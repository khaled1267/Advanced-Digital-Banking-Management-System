import assert from "node:assert/strict";
import test from "node:test";
import { getLoginRedirectPath } from "../src/lib/login-redirect";

test("login redirects each authenticated role to its dashboard", () => {
  assert.equal(getLoginRedirectPath("ADMIN"), "/admin/dashboard");
  assert.equal(getLoginRedirectPath("STAFF"), "/staff/dashboard");
  assert.equal(getLoginRedirectPath("CUSTOMER"), "/dashboard");
});

test("login rejects unknown or invalid roles without choosing a dashboard", () => {
  assert.equal(getLoginRedirectPath("BANK_STAFF"), null);
  assert.equal(getLoginRedirectPath("admin"), null);
  assert.equal(getLoginRedirectPath(null), null);
  assert.equal(getLoginRedirectPath({ role: "ADMIN" }), null);
});
