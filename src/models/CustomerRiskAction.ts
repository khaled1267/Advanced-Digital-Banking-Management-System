import mongoose, { Schema, type InferSchemaType } from "mongoose";

export const CUSTOMER_RISK_ACTIONS = ["MARK_SUSPICIOUS", "BLOCK", "UNBLOCK"] as const;

const customerRiskActionSchema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  actorId: { type: Schema.Types.ObjectId, ref: "User", required: true, immutable: true },
  action: { type: String, enum: CUSTOMER_RISK_ACTIONS, required: true, immutable: true },
  previousStatus: { type: String, enum: ["CLEAR", "SUSPICIOUS", "BLOCKED"], required: true, immutable: true },
  newStatus: { type: String, enum: ["CLEAR", "SUSPICIOUS", "BLOCKED"], required: true, immutable: true },
  reason: { type: String, trim: true, minlength: 3, maxlength: 500, required: true, immutable: true },
  createdAt: { type: Date, default: Date.now, required: true, immutable: true },
}, { versionKey: false });

customerRiskActionSchema.index({ customerId: 1, createdAt: -1 });

export type CustomerRiskActionDocument = InferSchemaType<typeof customerRiskActionSchema>;

export const CustomerRiskAction =
  (mongoose.models.CustomerRiskAction as mongoose.Model<CustomerRiskActionDocument> | undefined) ??
  mongoose.model<CustomerRiskActionDocument>("CustomerRiskAction", customerRiskActionSchema);
