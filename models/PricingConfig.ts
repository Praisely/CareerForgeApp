import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPricingConfig extends Document {
  transformationPrice: number;
  depositAmount: number;
  membershipMonthlyPrice: number;
  currency: string;
  updatedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const PricingConfigSchema = new Schema<IPricingConfig>(
  {
    transformationPrice: { type: Number, required: true, default: 3000 },
    depositAmount: { type: Number, required: true, default: 1500 },
    membershipMonthlyPrice: { type: Number, required: true, default: 500 },
    currency: { type: String, default: "ZAR" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const PricingConfig: Model<IPricingConfig> =
  mongoose.models.PricingConfig ?? mongoose.model<IPricingConfig>("PricingConfig", PricingConfigSchema);
export default PricingConfig;
