import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICredential {
  name: string;
  institution?: string;
  year?: number;
  verified: boolean;
  evidenceUrl?: string;
}

export interface IExperience {
  company: string;
  role: string;
  startDate: Date;
  endDate?: Date;
  current: boolean;
  description?: string;
}

export interface ICandidateProfile extends Document {
  candidate: Types.ObjectId;
  journey: Types.ObjectId;
  professionalSummary: string;
  skills: string[];
  experience: IExperience[];
  qualifications: ICredential[];
  certifications: ICredential[];
  industries: string[];
  salaryExpectation?: number;
  careerGoal: string;
  primaryTargetRole: string;
  secondaryTargetRole?: string;
  tertiaryTargetRole?: string;
  targetIndustries: string[];
  linkedinUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CredentialSchema = new Schema<ICredential>({
  name: { type: String, required: true },
  institution: String,
  year: Number,
  verified: { type: Boolean, default: false },
  evidenceUrl: String,
});

const ExperienceSchema = new Schema<IExperience>({
  company: { type: String, required: true },
  role: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: Date,
  current: { type: Boolean, default: false },
  description: String,
});

const CandidateProfileSchema = new Schema<ICandidateProfile>(
  {
    candidate: { type: Schema.Types.ObjectId, ref: "User", required: true },
    journey: { type: Schema.Types.ObjectId, ref: "Journey", required: true },
    professionalSummary: { type: String, default: "" },
    skills: [String],
    experience: [ExperienceSchema],
    qualifications: [CredentialSchema],
    certifications: [CredentialSchema],
    industries: [String],
    salaryExpectation: Number,
    careerGoal: { type: String, default: "" },
    primaryTargetRole: { type: String, default: "" },
    secondaryTargetRole: String,
    tertiaryTargetRole: String,
    targetIndustries: [String],
    linkedinUrl: String,
  },
  { timestamps: true }
);

const CandidateProfile: Model<ICandidateProfile> =
  mongoose.models.CandidateProfile ??
  mongoose.model<ICandidateProfile>("CandidateProfile", CandidateProfileSchema);
export default CandidateProfile;
