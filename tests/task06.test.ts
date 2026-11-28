import assert from "node:assert/strict";
import { test } from "node:test";
import { authenticateLoginUser } from "../src/lib/login-authentication";
import { calculateStatementBalances } from "../src/lib/account-statement-queries";
import { CustomerRiskAction } from "../src/models/CustomerRiskAction";
import { Transaction, TRANSACTION_STATUSES } from "../src/models/Transaction";
import { USER_ROLES, CUSTOMER_RISK_STATUSES, User } from "../src/models/User";

test("customer risk statuses and audit actions are modeled with separate customer state", async () => {
  assert.deepEqual(CUSTOMER_RISK_STATUSES, ["CLEAR", "SUSPICIOUS", "BLOCKED"]);
  assert.deepEqual(TRANSACTION_STATUSES, ["PENDING", "COMPLETED", "FAILED", "REVERSED"]);
  assert.ok(USER_ROLES.includes("CUSTOMER"));
  const action = new CustomerRiskAction({ customerId: "507f1f77bcf86cd799439011", actorId: "507f1f77bcf86cd799439012", action: "BLOCK", previousStatus: "SUSPICIOUS", newStatus: "BLOCKED", reason: "Verified suspicious activity" });
  await action.validate();
  assert.equal(User.schema.path("customerRiskStatus").options.default, "CLEAR");
});

test("blocked customers cannot log in while Staff authentication remains unaffected", async () => {
  const verify = async () => true;
  assert.equal(await authenticateLoginUser({ status: "ACTIVE", role: "CUSTOMER", customerRiskStatus: "BLOCKED", passwordHash: "hash" }, "password", verify), null);
  const staff = { status: "ACTIVE", role: "STAFF", customerRiskStatus: "BLOCKED", passwordHash: "hash" };
  assert.equal(await authenticateLoginUser(staff, "password", verify), staff);
});

test("new transactions default to a zero BDT fee and fee validation rejects negative values", async () => {
  const transaction = new Transaction({ transactionType: "TRANSFER", amount: "10.00", status: "COMPLETED" });
  assert.equal(transaction.fee?.toString(), "0.00");
  await transaction.validate();
  const invalid = new Transaction({ transactionType: "TRANSFER", amount: "10.00", fee: "-1.00", status: "COMPLETED" });
  await assert.rejects(invalid.validate());
});

test("a completed transfer and its compensating row preserve statement balances", () => {
  const accountId = "507f1f77bcf86cd799439011";
  const otherAccountId = "507f1f77bcf86cd799439012";
  const rows = [
    { _id: { toString: () => "original" }, transactionId: "original", transactionType: "TRANSFER" as const, fromAccount: accountId, toAccount: otherAccountId, amount: "25.00", createdAt: new Date("2026-01-01T00:00:00Z") },
    { _id: { toString: () => "compensation" }, transactionId: "compensation", transactionType: "TRANSFER" as const, fromAccount: otherAccountId, toAccount: accountId, amount: "25.00", createdAt: new Date("2026-01-02T00:00:00Z") },
  ];
  const statement = calculateStatementBalances(rows, accountId, { page: 1, limit: 10 });
  assert.equal(statement.total, 2);
  assert.equal(statement.closingBalance, "0.00");
  assert.equal(statement.transactions[0].debit, "25.00");
  assert.equal(statement.transactions[1].credit, "25.00");
});
