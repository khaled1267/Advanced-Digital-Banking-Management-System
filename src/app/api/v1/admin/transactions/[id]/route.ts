import { requireApiRoles } from "@/lib/admin-api";
import { connectToDatabase } from "@/lib/mongodb";
import { getSafeTransaction } from "@/lib/transaction-queries";
import { Transaction } from "@/models/Transaction";
import { reverseCompletedTransfer, TransactionReversalError } from "@/lib/transaction-reversal-operations";
import { isObjectIdOrHexString, Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiRoles(request, ["ADMIN", "STAFF"]);
  if (!authorization.ok) return authorization.response;
  const { id } = await context.params;
  if (!isObjectIdOrHexString(id)) {
    return NextResponse.json({ status: "error", message: "Invalid transaction id." }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const transaction = await Transaction.findById(id)
      .select("transactionId transactionType fromAccount toAccount amount fee currency status description createdAt updatedAt reversalOf reversalReason reversedAt reversedBy reversalTransaction")
      .populate({ path: "reversedBy", select: "name role" })
      .lean();
    if (!transaction) {
      return NextResponse.json({ status: "error", message: "Transaction not found." }, { status: 404 });
    }
    const safeTransaction = await getSafeTransaction(transaction, true);
    return NextResponse.json({ status: "success", data: { transaction: safeTransaction } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ status: "error", message: "Could not retrieve the transaction." }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const authorization = await requireApiRoles(request, ["ADMIN"]);
  if (!authorization.ok) return authorization.response;
  const { id } = await context.params;
  if (!isObjectIdOrHexString(id)) return NextResponse.json({ status: "error", message: "Invalid transaction id." }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ status: "error", message: "Request body must be valid JSON." }, { status: 400 }); }
  if (typeof body !== "object" || body === null || !("reason" in body) || typeof body.reason !== "string" || body.reason.trim().length < 3 || body.reason.trim().length > 500 || Object.keys(body).length !== 1) {
    return NextResponse.json({ status: "error", message: "A reversal reason between 3 and 500 characters is required." }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const reversal = await reverseCompletedTransfer(new Types.ObjectId(id), authorization.user._id, body.reason.trim());
    return NextResponse.json({ status: "success", data: { reversalId: reversal._id.toString(), transactionId: reversal.transactionId } }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof TransactionReversalError) {
      const status = error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : error.code === "NOT_REVERSIBLE" ? 422 : 409;
      const messages: Record<typeof error.code, string> = {
        NOT_FOUND: "Transaction not found.", NOT_REVERSIBLE: "Only unreversed completed transfers can currently be reversed.",
        INSUFFICIENT_COMPENSATION_BALANCE: "The receiving account no longer has enough funds for this reversal.",
        ACCOUNT_UNAVAILABLE: "Both accounts must be active BDT accounts to reverse this transfer.", BALANCE_LIMIT: "The sender account balance would exceed the supported limit.", CONFLICT: "This transaction was already changed or reversed.",
      };
      return NextResponse.json({ status: "error", message: messages[error.code] }, { status });
    }
    return NextResponse.json({ status: "error", message: "Could not safely reverse the transaction." }, { status: 500 });
  }
}
