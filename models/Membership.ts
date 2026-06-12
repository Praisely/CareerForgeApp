import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type MembershipStatus = "active" | "suspended" | "cancelled" | "expired";

export interface IMembership extends Document {
  candidate: Types.ObjectId;
  journey: Types.ObjectId;
  status: MembershipStatus;
  monthlyAmount: number;
  currency: string;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelledAt?: Date;
  suspendedAt?: Date;
  gracePeriodEnd?: Date;
  remindersSent: number;
  createdAt: Date;
  updatedAt: Date;
}

const MembershipSchema = new Schema<IMembership>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey", required: true },
    status: {
      type: String,
      enum: ["active", "suspended", "cancelled", "expired"],
      default: "active",
    },
    monthlyAmount: { type: Number, required: true },
    currency: { type: String, default: "ZAR" },
    stripeSubscriptionId: String,
    stripeCustomerId: String,
    currentPeriodStart: { type: Date, required: true },
    currentPeriodEnd: { type: Date, required: true },
    cancelledAt: Date,
    suspendedAt: Date,
    gracePeriodEnd: Date,
    remindersSent: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Membership: Model<IMembership> =
  mongoose.models.Membership ?? mongoose.model<IMembership>("Membership", MembershipSchema);
export default Membership;
