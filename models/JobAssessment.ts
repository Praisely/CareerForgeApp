import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type JobOutcome =
  | "pending"
  | "applied"
  | "no_response"
  | "rejected"
  | "interview_invited"
  | "final_interview"
  | "offer_received"
  | "offer_accepted";

export interface IAssessmentScore {
  overallScore: number;
  skillsMatch: number;
  experienceMatch: number;
  certificationsMatch: number;
  roleAlignment: number;
  industryAlignment: number;
  strengths: string[];
  gaps: string[];
  recommendations: string[];
}

export interface IJobAssessment extends Document {
  candidate: Types.ObjectId;
  journey: Types.ObjectId;
  profile: Types.ObjectId;
  jobTitle: string;
  jobUrl?: string;
  jobDescription: string;
  screenshotUrl?: string;
  assessmentNumber: number;
  isReassessment: boolean;
  score?: IAssessmentScore;
  outcome: JobOutcome;
  specialistComment?: string;
  assessedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const JobAssessmentSchema = new Schema<IJobAssessment>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey", required: true },
    profile: { type: Schema.Types.ObjectId, ref: "CandidateProfile", required: true },
    jobTitle: { type: String, required: true },
    jobUrl: String,
    jobDescription: { type: String, required: true },
    screenshotUrl: String,
    assessmentNumber: { type: Number, required: true },
    isReassessment: { type: Boolean, default: false },
    score: {
      overallScore: Number,
      skillsMatch: Number,
      experienceMatch: Number,
      certificationsMatch: Number,
      roleAlignment: Number,
      industryAlignment: Number,
      strengths: [String],
      gaps: [String],
      recommendations: [String],
    },
    outcome: {
      type: String,
      enum: [
        "pending",
        "applied",
        "no_response",
        "rejected",
        "interview_invited",
        "final_interview",
        "offer_received",
        "offer_accepted",
      ],
      default: "pending",
    },
    specialistComment: String,
    assessedAt: Date,
  },
  { timestamps: true }
);

const JobAssessment: Model<IJobAssessment> =
  mongoose.models.JobAssessment ?? mongoose.model<IJobAssessment>("JobAssessment", JobAssessmentSchema);
export default JobAssessment;
