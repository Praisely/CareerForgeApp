import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type JourneyStatus =
  | "deposit_pending"
  | "assessment_pending"
  | "consultation_scheduled"
  | "consultation_complete"
  | "final_payment_pending"
  | "phase2_in_progress"
  | "phase2_review"
  | "phase3_in_progress"
  | "completed"
  | "membership_active"
  | "dormant"
  | "terminated";

export interface IConsultation {
  scheduledAt?: Date;
  teamsLink?: string;
  notes?: string;
  completedAt?: Date;
}

export interface IJourney extends Document {
  candidate: Types.ObjectId;
  application: Types.ObjectId;
  journeyNumber: number;
  primaryTargetRole: string;
  secondaryTargetRole?: string;
  tertiaryTargetRole?: string;
  status: JourneyStatus;
  consultation: IConsultation;
  depositPaidAt?: Date;
  finalPaymentPaidAt?: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JourneySchema = new Schema<IJourney>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    application: { type: Schema.Types.ObjectId, ref: "Application", required: true },
    journeyNumber: { type: Number, required: true, default: 1 },
    primaryTargetRole: { type: String, required: true },
    secondaryTargetRole: String,
    tertiaryTargetRole: String,
    status: {
      type: String,
      enum: [
        "deposit_pending",
        "assessment_pending",
        "consultation_scheduled",
        "consultation_complete",
        "final_payment_pending",
        "phase2_in_progress",
        "phase2_review",
        "phase3_in_progress",
        "completed",
        "membership_active",
        "dormant",
        "terminated",
      ],
      default: "deposit_pending",
    },
    consultation: {
      scheduledAt: Date,
      teamsLink: String,
      notes: String,
      completedAt: Date,
    },
    depositPaidAt: Date,
    finalPaymentPaidAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

const Journey: Model<IJourney> =
  mongoose.models.Journey ?? mongoose.model<IJourney>("Journey", JourneySchema);
export default Journey;
