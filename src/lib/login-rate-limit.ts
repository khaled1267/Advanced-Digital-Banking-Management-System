import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { getAuthEnv } from "@/lib/env";
import { LoginRateLimit } from "@/models/LoginRateLimit";

const DEFAULT_WINDOW_SECONDS = 15 * 60;
const DEFAULT_ACCOUNT_LIMIT = 5;
const DEFAULT_IP_LIMIT = 30;
const DEFAULT_REGISTRATION_ACCOUNT_LIMIT = 3;
const DEFAULT_REGISTRATION_IP_LIMIT = 10;

export class LoginRateLimitConfigError extends Error {
  constructor() {
    super("Login rate limit configuration is invalid.");
    this.name = "LoginRateLimitConfigError";
  }
}

export class RateLimitDatabaseError extends Error {
  readonly mongoCode?: number;
  readonly mongoCodeName?: string;
  readonly operation: "RESERVE" | "RELEASE";

  constructor(error: unknown, operation: "RESERVE" | "RELEASE") {
    super("Login rate limit database operation failed.", { cause: error });
    this.name = "RateLimitDatabaseError";
    this.operation = operation;

    if (typeof error !== "object" || error === null) return;

    if ("code" in error && typeof error.code === "number" && Number.isSafeInteger(error.code)) {
      this.mongoCode = error.code;
    }
    if (
      "codeName" in error &&
      typeof error.codeName === "string" &&
      /^[A-Za-z0-9_]{1,64}$/.test(error.codeName)
    ) {
      this.mongoCodeName = error.codeName;
    }
  }
}

export type RateLimitBucket = { key: string; attempts: number; expiresAt: Date };

export interface RateLimitStore {
  reserve(key: string, now: Date, windowSeconds: number, maximum: number): Promise<RateLimitBucket>;
  release(key: string, expiresAt: Date): Promise<void>;
}

function positiveInteger(value: string | undefined, fallback: number) {
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 1_000_000) {
    throw new LoginRateLimitConfigError();
  }
  return parsed;
}

export function getLoginRateLimitConfig() {
  return {
    windowSeconds: positiveInteger(process.env.LOGIN_RATE_LIMIT_WINDOW_SECONDS, DEFAULT_WINDOW_SECONDS),
    accountMaximum: positiveInteger(process.env.LOGIN_ACCOUNT_MAX_ATTEMPTS, DEFAULT_ACCOUNT_LIMIT),
    ipMaximum: positiveInteger(process.env.LOGIN_IP_MAX_ATTEMPTS, DEFAULT_IP_LIMIT),
  };
}

export function getRegistrationRateLimitConfig() {
  return {
    windowSeconds: positiveInteger(process.env.REGISTRATION_RATE_LIMIT_WINDOW_SECONDS, DEFAULT_WINDOW_SECONDS),
    accountMaximum: positiveInteger(process.env.REGISTRATION_ACCOUNT_MAX_ATTEMPTS, DEFAULT_REGISTRATION_ACCOUNT_LIMIT),
    ipMaximum: positiveInteger(process.env.REGISTRATION_IP_MAX_ATTEMPTS, DEFAULT_REGISTRATION_IP_LIMIT),
  };
}

function hashBucket(kind: "account" | "ip" | "registration-account" | "registration-ip", value: string) {
  const { JWT_SECRET } = getAuthEnv();
  return createHmac("sha256", JWT_SECRET).update(`${kind}:${value}`).digest("hex");
}

function readClientIp(headers: Headers) {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp && realIp.length <= 64 && isIP(realIp)) return realIp;

  // Trust forwarding headers only when the hosting proxy overwrites them.
  const forwarded = headers.get("x-forwarded-for")?.split(",", 1)[0]?.trim();
  return forwarded && forwarded.length <= 64 && isIP(forwarded) ? forwarded : null;
}

function mongoErrorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error
    ? (error as { code?: number }).code
    : undefined;
}

export async function reserveMongoBucket(key: string, now: Date, windowSeconds: number, maximum: number) {
  const expiry = new Date(now.getTime() + windowSeconds * 1000);
  const update = [
    {
      $set: {
        attempts: {
          $cond: [
            { $gt: [{ $ifNull: ["$expiresAt", new Date(0)] }, now] },
            { $min: [maximum + 1, { $add: [{ $ifNull: ["$attempts", 0] }, 1] }] },
            1,
          ],
        },
        expiresAt: {
          $cond: [
            { $gt: [{ $ifNull: ["$expiresAt", new Date(0)] }, now] },
            "$expiresAt",
            expiry,
          ],
        },
      },
    },
  ];

  try {
    const doc = await LoginRateLimit.findOneAndUpdate({ _id: key }, update, {
      upsert: true,
      new: true,
      lean: true,
      updatePipeline: true,
    });
    if (!doc) throw new RateLimitDatabaseError(null, "RESERVE");
    return { key, attempts: doc.attempts, expiresAt: doc.expiresAt };
  } catch (error) {
    // A simultaneous first request can race to create the same _id; retry as an update.
    if (mongoErrorCode(error) !== 11000) {
      throw error instanceof RateLimitDatabaseError ? error : new RateLimitDatabaseError(error, "RESERVE");
    }

    try {
      const doc = await LoginRateLimit.findOneAndUpdate({ _id: key }, update, {
        new: true,
        lean: true,
        updatePipeline: true,
      });
      if (!doc) throw new RateLimitDatabaseError(null, "RESERVE");
      return { key, attempts: doc.attempts, expiresAt: doc.expiresAt };
    } catch (retryError) {
      throw retryError instanceof RateLimitDatabaseError
        ? retryError
        : new RateLimitDatabaseError(retryError, "RESERVE");
    }
  }
}

const mongoStore: RateLimitStore = {
  reserve: reserveMongoBucket,
  async release(key, expiresAt) {
    try {
      await LoginRateLimit.updateOne(
        { _id: key, expiresAt, attempts: { $gt: 0 } },
        { $inc: { attempts: -1 } },
      );
    } catch (error) {
      throw error instanceof RateLimitDatabaseError ? error : new RateLimitDatabaseError(error, "RELEASE");
    }
  },
};

function createAuthAttemptRateLimiter(
  store: RateLimitStore,
  config: ReturnType<typeof getLoginRateLimitConfig>,
  scope: "login" | "registration",
) {
  return {
    async reserve(email: string, ip: string | null, now = new Date()) {
      const accountBucketKind = scope === "login" ? "account" : "registration-account";
      const ipBucketKind = scope === "login" ? "ip" : "registration-ip";
      const account = await store.reserve(hashBucket(accountBucketKind, email.trim().toLowerCase()), now, config.windowSeconds, config.accountMaximum);
      if (account.attempts > config.accountMaximum) return { allowed: false as const, release: async () => {} };

      if (!ip) return { allowed: true as const, release: () => store.release(account.key, account.expiresAt) };

      let ipBucket: RateLimitBucket;
      try {
        ipBucket = await store.reserve(hashBucket(ipBucketKind, ip), now, config.windowSeconds, config.ipMaximum);
      } catch (error) {
        await store.release(account.key, account.expiresAt);
        throw error;
      }
      if (ipBucket.attempts > config.ipMaximum) {
        await store.release(account.key, account.expiresAt);
        return { allowed: false as const, release: async () => {} };
      }

      return {
        allowed: true as const,
        release: async () => {
          await Promise.all([store.release(account.key, account.expiresAt), store.release(ipBucket.key, ipBucket.expiresAt)]);
        },
      };
    },
  };
}

export function createLoginRateLimiter(store: RateLimitStore, config: ReturnType<typeof getLoginRateLimitConfig>) {
  return createAuthAttemptRateLimiter(store, config, "login");
}

export function createRegistrationRateLimiter(store: RateLimitStore, config: ReturnType<typeof getRegistrationRateLimitConfig>) {
  return createAuthAttemptRateLimiter(store, config, "registration");
}

let defaultLoginLimiter: ReturnType<typeof createLoginRateLimiter> | undefined;
let defaultRegistrationLimiter: ReturnType<typeof createRegistrationRateLimiter> | undefined;

export async function reserveLoginAttempt(email: string, headers: Headers) {
  defaultLoginLimiter ??= createLoginRateLimiter(mongoStore, getLoginRateLimitConfig());
  return defaultLoginLimiter.reserve(email, readClientIp(headers));
}

export async function reserveRegistrationAttempt(email: string, headers: Headers) {
  defaultRegistrationLimiter ??= createRegistrationRateLimiter(mongoStore, getRegistrationRateLimitConfig());
  return defaultRegistrationLimiter.reserve(email, readClientIp(headers));
}
