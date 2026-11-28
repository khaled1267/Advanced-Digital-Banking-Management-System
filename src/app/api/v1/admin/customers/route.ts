import { requireAdminApi } from "@/lib/admin-api";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function escapeRegex(value: string) { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

export async function GET(request: NextRequest) {
  const authorization = await requireAdminApi(request);
  if (!authorization.ok) return authorization.response;
  const search = (request.nextUrl.searchParams.get("search") ?? "").trim().slice(0, 100);
  const risk = request.nextUrl.searchParams.get("riskStatus");
  const page = Math.max(1, Math.min(100000, Number(request.nextUrl.searchParams.get("page")) || 1));
  const limit = Math.max(1, Math.min(50, Number(request.nextUrl.searchParams.get("limit")) || 10));
  if (risk && !["CLEAR", "SUSPICIOUS", "BLOCKED"].includes(risk)) {
    return NextResponse.json({ status: "error", message: "Invalid risk status." }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const filter: Record<string, unknown> = { role: "CUSTOMER" };
    const conditions: Record<string, unknown>[] = [];
    if (risk === "CLEAR") conditions.push({ $or: [{ customerRiskStatus: "CLEAR" }, { customerRiskStatus: { $exists: false } }] });
    else if (risk) conditions.push({ customerRiskStatus: risk });
    if (search) {
      const pattern = new RegExp(escapeRegex(search), "i");
      conditions.push({ $or: [{ name: pattern }, { email: pattern }] });
    }
    if (conditions.length) filter.$and = conditions;
    const [rows, total] = await Promise.all([
      User.find(filter).select("name email status customerRiskStatus createdAt updatedAt")
        .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    return NextResponse.json({ status: "success", data: {
      customers: rows.map((row) => ({ id: row._id.toString(), name: row.name, email: row.email, status: row.status, riskStatus: row.customerRiskStatus ?? "CLEAR", createdAt: row.createdAt })),
      total, page, limit, totalPages: Math.ceil(total / limit),
    } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ status: "error", message: "Could not retrieve customers." }, { status: 500 });
  }
}
