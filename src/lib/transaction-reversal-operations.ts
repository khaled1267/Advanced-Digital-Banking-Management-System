import mongoose from "mongoose";
import { formatBdtPaisa, MAX_BDT_PAISA, parseBdtPaisa } from "@/lib/bdt-money";
import { BankAccount } from "@/models/BankAccount";
import { Transaction } from "@/models/Transaction";

export class TransactionReversalError extends Error {
  constructor(readonly code: "NOT_FOUND" | "NOT_REVERSIBLE" | "INSUFFICIENT_COMPENSATION_BALANCE" | "ACCOUNT_UNAVAILABLE" | "BALANCE_LIMIT" | "CONFLICT") {
    super(code);
    this.name = "TransactionReversalError";
  }
}

export async function reverseCompletedTransfer(transactionId: mongoose.Types.ObjectId, actorId: mongoose.Types.ObjectId, reason: string) {
  const session = await mongoose.startSession();
  try {
    let reversal: InstanceType<typeof Transaction> | undefined;
    await session.withTransaction(async () => {
      const original = await Transaction.findById(transactionId).session(session);
      if (!original) throw new TransactionReversalError("NOT_FOUND");
      if (original.transactionType !== "TRANSFER" || original.status !== "COMPLETED" || original.reversalTransaction || (original.fee && parseBdtPaisa(original.fee.toString()) !== BigInt("0"))) {
        throw new TransactionReversalError("NOT_REVERSIBLE");
      }
      if (!original.fromAccount || !original.toAccount) throw new TransactionReversalError("NOT_REVERSIBLE");
      const amountPaisa = parseBdtPaisa(original.amount.toString());
      if (amountPaisa === null || amountPaisa <= BigInt("0")) throw new TransactionReversalError("NOT_REVERSIBLE");
      const sender = await BankAccount.findById(original.fromAccount).select("balance status currency").session(session);
      const receiver = await BankAccount.findById(original.toAccount).select("balance status currency").session(session);
      if (!sender || !receiver || sender.status !== "ACTIVE" || receiver.status !== "ACTIVE" || sender.currency !== "BDT" || receiver.currency !== "BDT") {
        throw new TransactionReversalError("ACCOUNT_UNAVAILABLE");
      }
      const receiverBalance = parseBdtPaisa(receiver.balance.toString());
      const senderBalance = parseBdtPaisa(sender.balance.toString());
      if (receiverBalance === null || senderBalance === null || receiverBalance < amountPaisa) {
        throw new TransactionReversalError("INSUFFICIENT_COMPENSATION_BALANCE");
      }
      if (senderBalance + amountPaisa > MAX_BDT_PAISA) throw new TransactionReversalError("BALANCE_LIMIT");
      const amount = mongoose.Types.Decimal128.fromString(formatBdtPaisa(amountPaisa));
      const negativeAmount = mongoose.Types.Decimal128.fromString(`-${formatBdtPaisa(amountPaisa)}`);
      const debit = await BankAccount.updateOne(
        { _id: receiver._id, status: "ACTIVE", currency: "BDT", balance: { $gte: amount } },
        { $inc: { balance: negativeAmount } }, { session },
      );
      if (debit.matchedCount !== 1) throw new TransactionReversalError("INSUFFICIENT_COMPENSATION_BALANCE");
      const credit = await BankAccount.updateOne(
        { _id: sender._id, status: "ACTIVE", currency: "BDT", balance: { $lte: mongoose.Types.Decimal128.fromString(formatBdtPaisa(MAX_BDT_PAISA - amountPaisa)) } },
        { $inc: { balance: amount } }, { session },
      );
      if (credit.matchedCount !== 1) throw new TransactionReversalError("BALANCE_LIMIT");
      const [created] = await Transaction.create([{
        transactionType: "TRANSFER",
        fromAccount: receiver._id,
        toAccount: sender._id,
        amount,
        fee: mongoose.Types.Decimal128.fromString("0.00"),
        currency: "BDT",
        status: "COMPLETED",
        description: `Reversal of ${original.transactionId}`,
        createdBy: actorId,
        reversalOf: original._id,
        reversedBy: actorId,
        reversedAt: new Date(),
        reversalReason: reason,
      }], { session });
      const updated = await Transaction.findOneAndUpdate(
        { _id: original._id, transactionType: "TRANSFER", status: "COMPLETED", reversalTransaction: { $exists: false } },
        { $set: { status: "REVERSED", reversedBy: actorId, reversedAt: created.reversedAt, reversalReason: reason, reversalTransaction: created._id } },
        { new: true, runValidators: true, session },
      );
      if (!updated) throw new TransactionReversalError("CONFLICT");
      reversal = created;
    });
    if (!reversal) throw new Error("Reversal transaction returned no result.");
    return reversal;
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) throw new TransactionReversalError("CONFLICT");
    throw error;
  } finally {
    await session.endSession();
  }
}
