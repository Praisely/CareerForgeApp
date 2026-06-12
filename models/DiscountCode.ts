import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type DiscountType = "percentage" | "fixed";
export type DiscountApplicableTo = "transformation" | "membership" | "both";

export interface IDiscountCode extends Document {
  code: string;
  type: DiscountType;
  value: number;
  applicableTo: DiscountApplicableTo;
  expiryDate?: Date;
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DiscountCodeSchema = new Schema<IDiscountCode>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percentage", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 },
    applicableTo: { type: String, enum: ["transformation", "membership", "both"], required: true },
    expiryDate: Date,
    usageLimit: Number,
    usageCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const DiscountCode: Model<IDiscountCode> =
  mongoose.models.DiscountCode ?? mongoose.model<IDiscountCode>("DiscountCode", DiscountCodeSchema);
export default DiscountCode;
