import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ApplicationStatus =
  | "submitted"
  | "accepted"
  | "rejected"
  | "archived";

export interface IAiSummary {
  professionalSummary: string;
  strengths: string[];
  risks: string[];
  careerGoalAlignment: string;
  generatedAt: Date;
}

export interface IApplication extends Document {
  candidate: Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  currentJobTitle: string;
  yearsOfExperience: number;
  careerGoal: string;
  cvUrl: string;
  cvFileName: string;
  identityType: "sa_id" | "passport";
  identityNumber: string;
  countryOfResidence: string;
  linkedinUrl?: string;
  status: ApplicationStatus;
  aiSummary?: IAiSummary;
  rejectedAt?: Date;
  acceptedAt?: Date;
  reviewedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    currentJobTitle: { type: String, required: true },
    yearsOfExperience: { type: Number, required: true, min: 0 },
    careerGoal: { type: String, required: true },
    cvUrl: { type: String, required: true },
    cvFileName: { type: String, required: true },
    identityType: { type: String, enum: ["sa_id", "passport"], required: true },
    identityNumber: { type: String, required: true },
    countryOfResidence: { type: String, required: true },
    linkedinUrl: String,
    status: {
      type: String,
      enum: ["submitted", "accepted", "rejected", "archived"],
      default: "submitted",
    },
    aiSummary: {
      professionalSummary: String,
      strengths: [String],
      risks: [String],
      careerGoalAlignment: String,
      generatedAt: Date,
    },
    rejectedAt: Date,
    acceptedAt: Date,
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const Application: Model<IApplication> =
  mongoose.models.Application ?? mongoose.model<IApplication>("Application", ApplicationSchema);
export default Application;
