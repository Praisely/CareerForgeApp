import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DiscoveryAssessment from "@/models/DiscoveryAssessment";
import Journey from "@/models/Journey";
import { z } from "zod";

const DiscoverySchema = z.object({
  journeyId: z.string(),
  currentCtc: z.number().min(0),
  jobFunctions: z.string().min(10),
  careerGoals: z.string().min(10),
  previousApplications: z.array(z.object({
    companyName: z.string(),
    role: z.string(),
    outcome: z.string(),
    date: z.string().optional(),
  })).optional(),
  supportingUrls: z.array(z.string().url()).optional(),
  screenshotUrls: z.array(z.string().url()).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const body = await req.json();
  const data = DiscoverySchema.parse(body);

  const existing = await DiscoveryAssessment.findOne({
    candidate: session.user.id,
    journey: data.journeyId,
  });

  if (existing) {
    const updated = await DiscoveryAssessment.findByIdAndUpdate(existing._id, {
      ...data,
      submittedAt: new Date(),
    }, { new: true });
    return NextResponse.json({ assessment: updated });
  }

  const assessment = await DiscoveryAssessment.create({
    candidate: session.user.id,
    journey: data.journeyId,
    currentCtc: data.currentCtc,
    jobFunctions: data.jobFunctions,
    careerGoals: data.careerGoals,
    previousApplications: data.previousApplications ?? [],
    supportingUrls: data.supportingUrls ?? [],
    screenshotUrls: data.screenshotUrls ?? [],
    submittedAt: new Date(),
  });

  // Advance journey status
  await Journey.findByIdAndUpdate(data.journeyId, { status: "consultation_scheduled" });

  return NextResponse.json({ assessment }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const { searchParams } = new URL(req.url);
  const journeyId = searchParams.get("journeyId");

  const assessment = await DiscoveryAssessment.findOne({
    candidate: session.user.id,
    ...(journeyId ? { journey: journeyId } : {}),
  }).lean();

  return NextResponse.json({ assessment });
}
