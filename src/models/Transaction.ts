import mongoose, { Schema, type InferSchemaType } from "mongoose";
import { generateTransactionId } from "@/lib/transaction-id";
import { isPositiveBdtDecimal } from "@/lib/bdt-money";

export const TRANSACTION_TYPES = [
  "DEPOSIT",
  "WITHDRAWAL",
  "TRANSFER",
  "LOAN_DISBURSEMENT",
  "LOAN_REPAYMENT",
] as const;
export const TRANSACTION_STATUSES = [
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REVERSED",
] as const;

const transactionSchema = new Schema(
  {
    transactionId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: generateTransactionId,
    },
    transactionType: {
      type: String,
      enum: TRANSACTION_TYPES,
      required: true,
    },
    fromAccount: {
      type: Schema.Types.ObjectId,
      ref: "BankAccount",
      default: undefined,
    },
    toAccount: {
      type: Schema.Types.ObjectId,
      ref: "BankAccount",
      default: undefined,
    },
    loanId: {
      type: Schema.Types.ObjectId,
      ref: "Loan",
      immutable: true,
      default: undefined,
    },
    amount: {
      type: Schema.Types.Decimal128,
      required: true,
      validate: {
        validator(value: mongoose.Types.Decimal128) {
          return isPositiveBdtDecimal(value.toString());
        },
        message: "Transaction amount must be greater than zero.",
      },
    },
    fee: {
      type: Schema.Types.Decimal128,
      default: () => mongoose.Types.Decimal128.fromString("0.00"),
      validate: {
        validator(value: mongoose.Types.Decimal128) {
          const amount = value?.toString();
          return amount !== undefined && /^\d{1,32}(?:\.\d{1,2})?$/.test(amount);
        },
        message: "Transaction fee must be a non-negative BDT amount with up to two decimal places.",
      },
    },
    currency: {
      type: String,
      enum: ["BDT"],
      default: "BDT",
      required: true,
    },
    status: {
      type: String,
      enum: TRANSACTION_STATUSES,
      default: "PENDING",
      required: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
    // Only customer transfer requests set this; other transaction records omit it.
    idempotencyKey: {
      type: String,
      match: /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i,
      immutable: true,
      default: undefined,
    },
    reversalOf: { type: Schema.Types.ObjectId, ref: "Transaction", immutable: true, default: undefined },
    reversedBy: { type: Schema.Types.ObjectId, ref: "User", immutable: true, default: undefined },
    reversedAt: { type: Date, immutable: true, default: undefined },
    reversalReason: { type: String, trim: true, maxlength: 500, immutable: true, default: undefined },
    reversalTransaction: { type: Schema.Types.ObjectId, ref: "Transaction", default: undefined },
  },
  { timestamps: true },
);

transactionSchema.index({ fromAccount: 1, createdAt: -1 });
transactionSchema.index({ toAccount: 1, createdAt: -1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ reversalOf: 1 }, { unique: true, partialFilterExpression: { reversalOf: { $type: "objectId" } }, name: "unique_reversal_per_transaction" });
transactionSchema.index({ transactionType: 1, createdAt: -1 });
transactionSchema.index(
  { loanId: 1 },
  {
    unique: true,
    partialFilterExpression: { loanId: { $type: "objectId" } },
    name: "unique_loan_disbursement",
  },
);
transactionSchema.index(
  { createdBy: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
    name: "unique_transfer_idempotency_per_customer",
  },
);

export type TransactionDocument = InferSchemaType<typeof transactionSchema>;

export const Transaction =
  (mongoose.models.Transaction as mongoose.Model<TransactionDocument> | undefined) ??
  mongoose.model<TransactionDocument>("Transaction", transactionSchema);
