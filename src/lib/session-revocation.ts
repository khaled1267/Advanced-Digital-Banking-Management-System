import { createHmac } from "node:crypto";
import { getAuthEnv } from "@/lib/env";
import { RevokedSession } from "@/models/RevokedSession";

export interface SessionRevocationStore {
  revoke(fingerprint: string, expiresAt: Date): Promise<void>;
  exists(fingerprint: string, now: Date): Promise<boolean>;
}

export function createTokenFingerprint(token: string) {
  const { JWT_SECRET } = getAuthEnv();
  return createHmac("sha256", JWT_SECRET).update(`session:${token}`).digest("hex");
}

const mongoStore: SessionRevocationStore = {
  async revoke(fingerprint, expiresAt) {
    await RevokedSession.updateOne(
      { _id: fingerprint },
      { $setOnInsert: { expiresAt } },
      { upsert: true },
    );
  },
  async exists(fingerprint, now) {
    return Boolean(await RevokedSession.exists({ _id: fingerprint, expiresAt: { $gt: now } }));
  },
};

export function createSessionRevocationService(
  store: SessionRevocationStore,
  fingerprint = createTokenFingerprint,
) {
  return {
    revoke: (token: string, expiresAt: Date) => store.revoke(fingerprint(token), expiresAt),
    isRevoked: (token: string, now = new Date()) => store.exists(fingerprint(token), now),
  };
}

const defaultService = createSessionRevocationService(mongoStore);

export const revokeSession = defaultService.revoke;

export async function isSessionRevoked(token: string, now = new Date()) {
  return defaultService.isRevoked(token, now);
}
