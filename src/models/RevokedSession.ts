import mongoose, { Schema, type InferSchemaType } from "mongoose";

const revokedSessionSchema = new Schema(
  {
    _id: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { versionKey: false },
);

revokedSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type RevokedSessionDocument = InferSchemaType<typeof revokedSessionSchema>;

export const RevokedSession =
  (mongoose.models.RevokedSession as mongoose.Model<RevokedSessionDocument> | undefined) ??
  mongoose.model<RevokedSessionDocument>("RevokedSession", revokedSessionSchema);
