import mongoose from "mongoose";
import { CustomerRiskAction, type CustomerRiskActionDocument } from "@/models/CustomerRiskAction";
import { User } from "@/models/User";

export class CustomerRiskError extends Error {
  constructor(readonly code: "NOT_FOUND" | "CONFLICT" | "INVALID_CUSTOMER") {
    super(code);
    this.name = "CustomerRiskError";
  }
}

export type CustomerRiskCommand = "MARK_SUSPICIOUS" | "BLOCK" | "UNBLOCK";

export async function applyCustomerRiskAction(
  customerId: mongoose.Types.ObjectId,
  actorId: mongoose.Types.ObjectId,
  action: CustomerRiskCommand,
  reason: string,
): Promise<CustomerRiskActionDocument> {
  const session = await mongoose.startSession();
  try {
    let result: CustomerRiskActionDocument | undefined;
    await session.withTransaction(async () => {
      const customer = await User.findOne({ _id: customerId, role: "CUSTOMER" })
        .select("customerRiskStatus")
        .session(session);
      if (!customer) {
        const exists = await User.exists({ _id: customerId }).session(session);
        throw new CustomerRiskError(exists ? "INVALID_CUSTOMER" : "NOT_FOUND");
      }
      const previousStatus = customer.customerRiskStatus ?? "CLEAR";
      const newStatus = action === "BLOCK" ? "BLOCKED" : action === "UNBLOCK" ? "SUSPICIOUS" : "SUSPICIOUS";
      const allowed = (action === "MARK_SUSPICIOUS" && previousStatus === "CLEAR")
        || (action === "BLOCK" && previousStatus === "SUSPICIOUS")
        || (action === "UNBLOCK" && previousStatus === "BLOCKED");
      if (!allowed) throw new CustomerRiskError("CONFLICT");

      const statusFilter: Record<string, unknown> = { _id: customerId, role: "CUSTOMER" };
      if (previousStatus === "CLEAR") statusFilter.$or = [{ customerRiskStatus: "CLEAR" }, { customerRiskStatus: { $exists: false } }];
      else statusFilter.customerRiskStatus = previousStatus;
      const updated = await User.findOneAndUpdate(
        statusFilter as never,
        { $set: { customerRiskStatus: newStatus } },
        { new: true, runValidators: true, session },
      );
      if (!updated) throw new CustomerRiskError("CONFLICT");
      const [entry] = await CustomerRiskAction.create([{
        customerId,
        actorId,
        action,
        previousStatus,
        newStatus,
        reason,
        createdAt: new Date(),
      }], { session });
      result = entry.toObject() as CustomerRiskActionDocument;
    });
    if (!result) throw new Error("Customer risk action transaction returned no result.");
    return result;
  } finally {
    await session.endSession();
  }
}
