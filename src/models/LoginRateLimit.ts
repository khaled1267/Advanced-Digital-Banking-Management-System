import mongoose, { Schema, type InferSchemaType } from "mongoose";

const loginRateLimitSchema = new Schema(
  {
    _id: { type: String, required: true },
    attempts: { type: Number, required: true, min: 0 },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

loginRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type LoginRateLimitDocument = InferSchemaType<typeof loginRateLimitSchema>;

export const LoginRateLimit =
  (mongoose.models.LoginRateLimit as mongoose.Model<LoginRateLimitDocument> | undefined) ??
  mongoose.model<LoginRateLimitDocument>("LoginRateLimit", loginRateLimitSchema);
