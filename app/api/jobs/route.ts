import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import JobAssessment from "@/models/JobAssessment";
import CandidateProfile from "@/models/CandidateProfile";
import Membership from "@/models/Membership";
import { assessJobFit } from "@/lib/ai";
import { z } from "zod";

const FREE_ASSESSMENTS = 2;

const JobSchema = z.object({
  journeyId: z.string(),
  jobTitle: z.string().min(2),
  jobUrl: z.string().url().optional().or(z.literal("")),
  jobDescription: z.string().min(50),
  screenshotUrl: z.string().url().optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const body = await req.json();
  const data = JobSchema.parse(body);

  // Count unique assessments (non-reassessments) for this journey
  const assessmentCount = await JobAssessment.countDocuments({
    candidate: session.user.id,
    journey: data.journeyId,
    isReassessment: false,
  });

  // Check membership
  const activeMembership = await Membership.findOne({
    candidate: session.user.id,
    status: "active",
  });

  const hasUnlimited = activeMembership != null;

  if (!hasUnlimited && assessmentCount >= FREE_ASSESSMENTS) {
    return NextResponse.json(
      {
        error: "assessment_limit_reached",
        message: "You have used all your complimentary assessments. Please subscribe to membership for unlimited assessments.",
        assessmentCount,
      },
      { status: 402 }
    );
  }

  const profile = await CandidateProfile.findOne({
    candidate: session.user.id,
    journey: data.journeyId,
  }).lean();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found for this journey" }, { status: 404 });
  }

  const assessment = await JobAssessment.create({
    candidate: session.user.id,
    journey: data.journeyId,
    profile: profile._id,
    jobTitle: data.jobTitle,
    jobUrl: data.jobUrl || undefined,
    jobDescription: data.jobDescription,
    screenshotUrl: data.screenshotUrl || undefined,
    assessmentNumber: assessmentCount + 1,
    isReassessment: false,
  });

  // Run AI assessment asynchronously
  assessJobFit({
    candidateProfile: profile as Record<string, unknown>,
    jobDescription: data.jobDescription,
    jobTitle: data.jobTitle,
  })
    .then(async (result) => {
      await JobAssessment.findByIdAndUpdate(assessment._id, {
        score: result,
        assessedAt: new Date(),
      });
    })
    .catch(console.error);

  const warningLevel =
    assessmentCount + 1 === FREE_ASSESSMENTS - 1
      ? "first_warning"
      : assessmentCount + 1 === FREE_ASSESSMENTS
        ? "final_warning"
        : null;

  return NextResponse.json({ assessment, warningLevel }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const { searchParams } = new URL(req.url);
  const journeyId = searchParams.get("journeyId");

  const filter: Record<string, unknown> =
    session.user.role === "candidate" ? { candidate: session.user.id } : {};
  if (journeyId) filter.journey = journeyId;

  const assessments = await JobAssessment.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ assessments });
}
