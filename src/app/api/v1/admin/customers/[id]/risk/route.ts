import { requireAdminApi } from "@/lib/admin-api";
import { applyCustomerRiskAction, CustomerRiskError, type CustomerRiskCommand } from "@/lib/customer-risk-operations";
import { connectToDatabase } from "@/lib/mongodb";
import { isObjectIdOrHexString, Types } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
type RouteContext = { params: Promise<{ id: string }> };
const bodySchema = z.object({ action: z.enum(["MARK_SUSPICIOUS", "BLOCK", "UNBLOCK"]), reason: z.string().trim().min(3).max(500) }).strict();

export async function POST(request: NextRequest, context: RouteContext) {
  const authorization = await requireAdminApi(request);
  if (!authorization.ok) return authorization.response;
  const { id } = await context.params;
  if (!isObjectIdOrHexString(id)) return NextResponse.json({ status: "error", message: "Invalid customer id." }, { status: 400 });
  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ status: "error", message: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ status: "error", message: "Choose a valid action and enter a reason of at least 3 characters." }, { status: 400 });
  try {
    await connectToDatabase();
    const entry = await applyCustomerRiskAction(new Types.ObjectId(id), authorization.user._id, parsed.data.action as CustomerRiskCommand, parsed.data.reason);
    return NextResponse.json({ status: "success", data: { action: entry.action, riskStatus: entry.newStatus, createdAt: entry.createdAt } });
  } catch (error: unknown) {
    if (error instanceof CustomerRiskError) {
      const status = error.code === "NOT_FOUND" ? 404 : error.code === "INVALID_CUSTOMER" ? 400 : 409;
      return NextResponse.json({ status: "error", message: error.code === "CONFLICT" ? "Customer risk status changed or this action is not allowed from the current status." : error.message }, { status });
    }
    return NextResponse.json({ status: "error", message: "Could not update customer risk status." }, { status: 500 });
  }
}
