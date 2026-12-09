import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { SignJWT } from "jose";
import { NextRequest } from "next/server";
import { createLoginRateLimiter, createRegistrationRateLimiter, type RateLimitStore, type RateLimitBucket } from "../src/lib/login-rate-limit";
import { authenticateLoginUser } from "../src/lib/login-authentication";
import { createSessionRevocationService } from "../src/lib/session-revocation";
import { AUTH_COOKIE_NAME, createSessionToken, verifySessionToken } from "../src/lib/session";
import { isSessionAllowed } from "../src/lib/authorization";
import { POST as logout } from "../src/app/api/v1/auth/logout/route";
import { GET as getMe } from "../src/app/api/v1/auth/me/route";

process.env.JWT_SECRET ??= "test-only-secret-with-at-least-32-characters";

class MemoryRateLimitStore implements RateLimitStore {
  readonly buckets = new Map<string, RateLimitBucket>();

  async reserve(key: string, now: Date, windowSeconds: number, maximum: number) {
    const current = this.buckets.get(key);
    const bucket = current && current.expiresAt > now
      ? { ...current, attempts: Math.min(maximum + 1, current.attempts + 1) }
      : { key, attempts: 1, expiresAt: new Date(now.getTime() + windowSeconds * 1000) };
    this.buckets.set(key, bucket);
    return bucket;
  }

  async release(key: string, expiresAt: Date) {
    const current = this.buckets.get(key);
    if (current?.expiresAt.getTime() === expiresAt.getTime() && current.attempts > 0) {
      this.buckets.set(key, { ...current, attempts: current.attempts - 1 });
    }
  }
}

test("failed login reservations activate account lockout and expire after cooldown", async () => {
  const store = new MemoryRateLimitStore();
  const limiter = createLoginRateLimiter(store, { windowSeconds: 60, accountMaximum: 3, ipMaximum: 20 });
  const now = new Date("2026-01-01T00:00:00Z");

  assert.equal((await limiter.reserve("unknown@example.test", "192.0.2.10", now)).allowed, true);
  assert.equal((await limiter.reserve("unknown@example.test", "192.0.2.11", now)).allowed, true);
  assert.equal((await limiter.reserve("unknown@example.test", "192.0.2.12", now)).allowed, true);
  assert.equal((await limiter.reserve("unknown@example.test", "192.0.2.13", now)).allowed, false);
  const retry = await limiter.reserve("unknown@example.test", "192.0.2.13", new Date(now.getTime() + 60_001));
  assert.equal(retry.allowed, true);
  const authenticated = await authenticateLoginUser(
    { status: "ACTIVE", passwordHash: "hash" },
    "valid-password",
    async (password) => password === "valid-password",
  );
  assert.ok(authenticated);
  if (retry.allowed) await retry.release();
});

test("IP limit is shared across account names and successful authentication can release its slot", async () => {
  const store = new MemoryRateLimitStore();
  const limiter = createLoginRateLimiter(store, { windowSeconds: 60, accountMaximum: 20, ipMaximum: 2 });
  const now = new Date("2026-01-01T00:00:00Z");

  const first = await limiter.reserve("one@example.test", "192.0.2.10", now);
  assert.equal(first.allowed, true);
  if (first.allowed) await first.release();
  assert.equal((await limiter.reserve("two@example.test", "192.0.2.10", now)).allowed, true);
  assert.equal((await limiter.reserve("three@example.test", "192.0.2.10", now)).allowed, true);
  assert.equal((await limiter.reserve("four@example.test", "192.0.2.10", now)).allowed, false);
});

test("registration attempts use persistent scoped account and IP buckets", async () => {
  const store = new MemoryRateLimitStore();
  const config = { windowSeconds: 60, accountMaximum: 2, ipMaximum: 2 };
  const registrationLimiter = createRegistrationRateLimiter(store, config);
  const loginLimiter = createLoginRateLimiter(store, config);
  const now = new Date("2026-01-01T00:00:00Z");

  const legacyAccountKey = createHmac("sha256", process.env.JWT_SECRET!)
    .update("account:new@example.test")
    .digest("hex");
  store.buckets.set(legacyAccountKey, {
    key: legacyAccountKey,
    attempts: 1,
    expiresAt: new Date(now.getTime() + 60_000),
  });
  assert.equal((await loginLimiter.reserve("new@example.test", "192.0.2.12", now)).allowed, true);
  assert.equal((await loginLimiter.reserve("new@example.test", "192.0.2.13", now)).allowed, false);

  assert.equal((await registrationLimiter.reserve("new@example.test", "192.0.2.10", now)).allowed, true);
  assert.equal((await registrationLimiter.reserve("new@example.test", "192.0.2.10", now)).allowed, true);
  assert.equal((await registrationLimiter.reserve("new@example.test", "192.0.2.10", now)).allowed, false);

  assert.equal((await registrationLimiter.reserve("other@example.test", "192.0.2.11", now)).allowed, true);
  assert.equal((await registrationLimiter.reserve("third@example.test", "192.0.2.11", now)).allowed, true);
  assert.equal((await registrationLimiter.reserve("fourth@example.test", "192.0.2.11", now)).allowed, false);
  assert.equal((await loginLimiter.reserve("other@example.test", "192.0.2.10", now)).allowed, true);
});

test("concurrent account reservations cannot exceed the configured allowed count", async () => {
  const limiter = createLoginRateLimiter(new MemoryRateLimitStore(), {
    windowSeconds: 60,
    accountMaximum: 3,
    ipMaximum: 100,
  });
  const results = await Promise.all(
    Array.from({ length: 12 }, (_, index) => limiter.reserve("race@example.test", `192.0.2.${index + 1}`)),
  );
  assert.equal(results.filter((result) => result.allowed).length, 3);
});

test("Admin, Staff, and Customer accounts authenticate through the same password path", async () => {
  for (const role of ["ADMIN", "STAFF", "CUSTOMER"] as const) {
    const account = { role, status: "ACTIVE", passwordHash: "stored-hash" };
    const result = await authenticateLoginUser(account, "correct-password", async (password, hash) =>
      password === "correct-password" && hash === "stored-hash",
    );
    assert.equal(result?.role, role);
  }
});

test("failed and inactive accounts have no authenticated result", async () => {
  const verify = async (password: string) => password === "correct";
  assert.equal(await authenticateLoginUser(null, "incorrect", verify), null);
  assert.equal(
    await authenticateLoginUser({ status: "ACTIVE", passwordHash: "hash" }, "incorrect", verify),
    null,
  );
  assert.equal(
    await authenticateLoginUser({ status: "INACTIVE", passwordHash: "hash" }, "correct", verify),
    null,
  );
});

test("logout revocation stores only a token fingerprint and stops applying after expiry", async () => {
  const revoked = new Map<string, Date>();
  const service = createSessionRevocationService(
    {
      async revoke(fingerprint, expiresAt) { revoked.set(fingerprint, expiresAt); },
      async exists(fingerprint, now) {
        const expiresAt = revoked.get(fingerprint);
        return Boolean(expiresAt && expiresAt > now);
      },
    },
    (token) => `fingerprint:${token.length}`,
  );
  const token = "opaque.jwt.value";
  const controlledNow = new Date("2030-06-15T12:00:00.000Z");
  const expiresAt = new Date(controlledNow.getTime() + 5 * 60 * 1000);
  const beforeExpiry = new Date(expiresAt.getTime() - 1);
  await service.revoke(token, expiresAt);
  assert.equal([...revoked.keys()].includes(token), false);
  assert.equal(await service.isRevoked(token, beforeExpiry), true);
  assert.equal(await isSessionAllowed(token, (sessionToken) => service.isRevoked(sessionToken, beforeExpiry)), false);
  assert.equal(await service.isRevoked(token, expiresAt), false);
  assert.equal(await isSessionAllowed(token, (sessionToken) => service.isRevoked(sessionToken, expiresAt)), true);
});

test("expired JWT is rejected before a database lookup", async () => {
  const now = Math.floor(Date.now() / 1000);
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject("656000000000000000000001")
    .setIssuer("bank-management-system")
    .setAudience("bank-management-system-app")
    .setIssuedAt(now - 20)
    .setExpirationTime(now - 10)
    .sign(new TextEncoder().encode(process.env.JWT_SECRET));
  const expired = await verifySessionToken(token);
  assert.equal(expired, null);
});

test("logout clears the HttpOnly session cookie when there is no current cookie", async () => {
  const response = await logout();
  const cookie = response.headers.get("set-cookie") ?? "";
  assert.equal(response.status, 200);
  assert.match(cookie, new RegExp(`^${AUTH_COOKIE_NAME}=`));
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /Max-Age=0/i);
});

test("session token remains valid across repeated verification until expiry", async () => {
  const token = await createSessionToken("656000000000000000000001");
  assert.equal((await verifySessionToken(token))?.userId, "656000000000000000000001");
  assert.equal((await verifySessionToken(token))?.userId, "656000000000000000000001");
});

test("current-user API rejects anonymous requests without database access", async () => {
  const response = await getMe(new NextRequest("http://localhost/api/v1/auth/me"));
  assert.equal(response.status, 401);
});
