import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IApplicationOutcome {
  companyName: string;
  role: string;
  outcome: string;
  date?: Date;
}

export interface IDiscoveryAssessment extends Document {
  candidate: Types.ObjectId;
  journey: Types.ObjectId;
  currentCtc: number;
  jobFunctions: string;
  careerGoals: string;
  previousApplications: IApplicationOutcome[];
  supportingUrls: string[];
  screenshotUrls: string[];
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DiscoveryAssessmentSchema = new Schema<IDiscoveryAssessment>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey", required: true },
    currentCtc: { type: Number, required: true },
    jobFunctions: { type: String, required: true },
    careerGoals: { type: String, required: true },
    previousApplications: [
      {
        companyName: String,
        role: String,
        outcome: String,
        date: Date,
      },
    ],
    supportingUrls: [String],
    screenshotUrls: [String],
    submittedAt: Date,
  },
  { timestamps: true }
);

const DiscoveryAssessment: Model<IDiscoveryAssessment> =
  mongoose.models.DiscoveryAssessment ??
  mongoose.model<IDiscoveryAssessment>("DiscoveryAssessment", DiscoveryAssessmentSchema);
export default DiscoveryAssessment;
