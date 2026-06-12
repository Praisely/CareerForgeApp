import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type DeliverableType = "cv" | "linkedin" | "branding" | "gap_analysis" | "consultation_report" | "supporting";
export type DeliverableStatus = "locked" | "released" | "pending_approval" | "approved" | "revision_requested";

export interface IDeliverable extends Document {
  candidate: Types.ObjectId;
  journey: Types.ObjectId;
  type: DeliverableType;
  versionNumber: number;
  fileUrl: string;
  fileName: string;
  fileSize?: number;
  status: DeliverableStatus;
  uploadedBy: Types.ObjectId;
  releasedAt?: Date;
  approvedAt?: Date;
  revisionRequestedAt?: Date;
  revisionNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DeliverableSchema = new Schema<IDeliverable>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey", required: true },
    type: {
      type: String,
      enum: ["cv", "linkedin", "branding", "gap_analysis", "consultation_report", "supporting"],
      required: true,
    },
    versionNumber: { type: Number, required: true, default: 1 },
    fileUrl: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: Number,
    status: {
      type: String,
      enum: ["locked", "released", "pending_approval", "approved", "revision_requested"],
      default: "locked",
    },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    releasedAt: Date,
    approvedAt: Date,
    revisionRequestedAt: Date,
    revisionNote: String,
  },
  { timestamps: true }
);

const Deliverable: Model<IDeliverable> =
  mongoose.models.Deliverable ?? mongoose.model<IDeliverable>("Deliverable", DeliverableSchema);
export default Deliverable;
