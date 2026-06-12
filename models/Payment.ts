import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PaymentType = "deposit" | "balance" | "full" | "membership";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface IPayment extends Document {
  candidate: Types.ObjectId;
  journey?: Types.ObjectId;
  type: PaymentType;
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripePaymentIntentId?: string;
  stripeSessionId?: string;
  discountCode?: string;
  discountAmount?: number;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey" },
    type: { type: String, enum: ["deposit", "balance", "full", "membership"], required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "ZAR" },
    status: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
    stripePaymentIntentId: String,
    stripeSessionId: String,
    discountCode: String,
    discountAmount: Number,
    paidAt: Date,
  },
  { timestamps: true }
);

const Payment: Model<IPayment> =
  mongoose.models.Payment ?? mongoose.model<IPayment>("Payment", PaymentSchema);
export default Payment;
