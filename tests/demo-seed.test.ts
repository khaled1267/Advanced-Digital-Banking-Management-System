import assert from "node:assert/strict";
import test from "node:test";
import { assertSafeDemoSeedEnvironment, DEMO_DATABASE, DEMO_SEED_CONFIRMATION } from "../src/lib/demo-seed";

const safeEnvironment = {
  NODE_ENV: "development",
  MONGODB_DATABASE: "banking_management",
  MONGODB_DEMO_DATABASE: DEMO_DATABASE,
  DEMO_SEED_CONFIRMATION,
  MONGODB_DEMO_URI: "mongodb://demo.invalid",
  DEMO_ADMIN_PASSWORD: "admin-demo-password",
  DEMO_STAFF_PASSWORD: "staff-demo-password",
  DEMO_CUSTOMER_PASSWORD: "customer-demo-password",
};

test("demo seed requires its separate demo database, URI, and confirmation", () => {
  assert.doesNotThrow(() => assertSafeDemoSeedEnvironment(safeEnvironment));
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, MONGODB_DEMO_DATABASE: "banking_management" }));
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, MONGODB_DEMO_DATABASE: undefined }));
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, MONGODB_DEMO_URI: undefined }));
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, DEMO_SEED_CONFIRMATION: undefined }));
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, DEMO_ADMIN_PASSWORD: undefined }));
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, DEMO_STAFF_PASSWORD: "short" }));
  assert.throws(() => assertSafeDemoSeedEnvironment({
    ...safeEnvironment,
    DEMO_CUSTOMER_PASSWORD: safeEnvironment.DEMO_ADMIN_PASSWORD,
  }));
});

test("demo seed refuses production mode", () => {
  assert.throws(() => assertSafeDemoSeedEnvironment({ ...safeEnvironment, NODE_ENV: "production" }), /disabled/);
});
