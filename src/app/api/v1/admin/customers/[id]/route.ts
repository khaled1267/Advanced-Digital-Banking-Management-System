import { requireAdminApi } from "@/lib/admin-api";
import { connectToDatabase } from "@/lib/mongodb";
import { BankAccount } from "@/models/BankAccount";
import { CustomerRiskAction } from "@/models/CustomerRiskAction";
import { SuspiciousTransactionFlag } from "@/models/SuspiciousTransactionFlag";
import { Transaction } from "@/models/Transaction";
import { User } from "@/models/User";
import { isObjectIdOrHexString } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const authorization = await requireAdminApi(request);
  if (!authorization.ok) return authorization.response;
  const { id } = await context.params;
  if (!isObjectIdOrHexString(id)) return NextResponse.json({ status: "error", message: "Invalid customer id." }, { status: 400 });
  try {
    await connectToDatabase();
    const customer = await User.findOne({ _id: id, role: "CUSTOMER" }).select("name email status customerRiskStatus createdAt updatedAt").lean();
    if (!customer) return NextResponse.json({ status: "error", message: "Customer not found." }, { status: 404 });
    const accounts = await BankAccount.find({ userId: customer._id }).select("_id accountNumber accountType status balance currency createdAt").lean();
    const accountIds = accounts.map((account) => account._id);
    const transactions = accountIds.length ? await Transaction.find({ $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }] })
      .select("transactionId transactionType fromAccount toAccount amount currency fee status description reversalOf createdAt")
      .sort({ createdAt: -1, _id: -1 }).limit(50).lean() : [];
    const relatedTransactions = accountIds.length ? await Transaction.find({ $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }] }).select("_id transactionId").sort({ createdAt: -1 }).limit(1000).lean() : [];
    const relatedReferenceById = new Map(relatedTransactions.map((row) => [row._id.toString(), row.transactionId]));
    const flags = relatedTransactions.length ? await SuspiciousTransactionFlag.find({ targetType: "TRANSACTION", targetId: { $in: relatedTransactions.map((row) => row._id) } })
      .select("targetId status active reason explanation flaggedAt flaggedBy reviewedAt adminReviewNote")
      .populate({ path: "flaggedBy", select: "name role" }).sort({ flaggedAt: -1 }).lean() : [];
    const actions = await CustomerRiskAction.find({ customerId: customer._id }).populate({ path: "actorId", select: "name role" }).sort({ createdAt: -1 }).limit(100).lean();
    const accountMap = new Map(accounts.map((account) => [account._id.toString(), { id: account._id.toString(), maskedAccountNumber: `•••• ${account.accountNumber.slice(-4)}` }]));
    return NextResponse.json({ status: "success", data: {
      customer: { id: customer._id.toString(), name: customer.name, email: customer.email, status: customer.status, riskStatus: customer.customerRiskStatus ?? "CLEAR", createdAt: customer.createdAt },
      accounts: accounts.map((account) => ({ id: account._id.toString(), maskedAccountNumber: `•••• ${account.accountNumber.slice(-4)}`, accountType: account.accountType, status: account.status, balance: account.balance.toString(), currency: account.currency })),
      transactions: transactions.map((row) => ({ id: row._id.toString(), transactionId: row.transactionId, transactionType: row.transactionType, fromAccount: row.fromAccount ? accountMap.get(row.fromAccount.toString()) ?? null : null, toAccount: row.toAccount ? accountMap.get(row.toAccount.toString()) ?? null : null, amount: row.amount.toString(), fee: row.fee?.toString() ?? "0.00", currency: row.currency, status: row.status, description: row.description ?? null, reversalOf: row.reversalOf?.toString() ?? null, createdAt: row.createdAt })),
      suspiciousFlags: flags.map((flag) => { const actor = flag.flaggedBy as unknown as { name: string; role: string } | null; return { id: flag._id.toString(), transactionId: relatedReferenceById.get(flag.targetId.toString()) ?? "Transaction", reason: flag.reason, explanation: flag.explanation ?? null, status: flag.status, active: flag.active, flaggedAt: flag.flaggedAt, flaggedBy: actor && typeof actor === "object" && "name" in actor ? { name: actor.name, role: actor.role } : null, reviewedAt: flag.reviewedAt ?? null, adminReviewNote: flag.adminReviewNote ?? null }; }),
      riskHistory: actions.map((action) => { const actor = action.actorId as unknown as { name: string; role: string } | null; return { action: action.action, previousStatus: action.previousStatus, newStatus: action.newStatus, reason: action.reason, createdAt: action.createdAt, actor: actor && typeof actor === "object" && "name" in actor ? { name: actor.name, role: actor.role } : null }; }),
    } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ status: "error", message: "Could not retrieve customer details." }, { status: 500 });
  }
}
