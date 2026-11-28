import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LoginRateLimit } from "../src/models/LoginRateLimit";
import { RateLimitDatabaseError, reserveMongoBucket } from "../src/lib/login-rate-limit";

type RateLimitModelStub = {
  findOneAndUpdate: (filter: unknown, update: unknown, options?: Record<string, unknown>) => Promise<unknown>;
};

const rateLimitModel = LoginRateLimit as unknown as RateLimitModelStub;

async function withFindOneAndUpdateStub<T>(
  stub: RateLimitModelStub["findOneAndUpdate"],
  callback: () => Promise<T>,
) {
  const original = rateLimitModel.findOneAndUpdate;
  rateLimitModel.findOneAndUpdate = stub;
  try {
    return await callback();
  } finally {
    rateLimitModel.findOneAndUpdate = original;
  }
}

test("rate-limit database wrapper preserves cause and operation without copying unsafe details", () => {
  const original = Object.assign(new Error("private database detail"), { code: 13, codeName: "Unauthorized" });
  const wrapped = new RateLimitDatabaseError(original, "RESERVE");
  assert.equal(wrapped.cause, original);
  assert.equal(wrapped.operation, "RESERVE");
  assert.equal(wrapped.mongoCode, 13);
  assert.equal(wrapped.mongoCodeName, "Unauthorized");
  assert.equal(wrapped.message.includes(original.message), false);
});

test("primary RESERVE upsert enables Mongoose update pipelines", async () => {
  const calls: Array<{ filter: unknown; update: unknown; options?: Record<string, unknown> }> = [];
  const expiresAt = new Date("2026-01-01T00:15:00.000Z");
  await withFindOneAndUpdateStub(async (filter, update, options) => {
    calls.push({ filter, update, options });
    return { attempts: 1, expiresAt };
  }, async () => {
    const result = await reserveMongoBucket("bucket-key", new Date("2026-01-01T00:00:00.000Z"), 900, 5);
    assert.equal(result.attempts, 1);
  });
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].filter, { _id: "bucket-key" });
  assert.ok(Array.isArray(calls[0].update));
  assert.equal(calls[0].options?.upsert, true);
  assert.equal(calls[0].options?.updatePipeline, true);
});

test("duplicate-key RESERVE fallback also enables update pipelines without upsert", async () => {
  const calls: Array<{ options?: Record<string, unknown> }> = [];
  const expiresAt = new Date("2026-01-01T00:15:00.000Z");
  const duplicate = Object.assign(new Error("private duplicate-key detail"), { code: 11000 });
  await withFindOneAndUpdateStub(async (_filter, _update, options) => {
    calls.push({ options });
    if (calls.length === 1) throw duplicate;
    return { attempts: 2, expiresAt };
  }, async () => {
    const result = await reserveMongoBucket("bucket-key", new Date("2026-01-01T00:00:00.000Z"), 900, 5);
    assert.equal(result.attempts, 2);
  });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].options?.upsert, true);
  assert.equal(calls[0].options?.updatePipeline, true);
  assert.equal(calls[1].options?.upsert, undefined);
  assert.equal(calls[1].options?.updatePipeline, true);
});

test("login route still maps a denied reservation to HTTP 429", () => {
  const route = readFileSync(new URL("../src/app/api/v1/auth/login/route.ts", import.meta.url), "utf8");
  assert.match(route, /if\s*\(!attempt\.allowed\)\s*\{\s*return errorResponse\(429,/);
});
