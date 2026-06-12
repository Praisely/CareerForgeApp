import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import CandidateProfile from "@/models/CandidateProfile";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const { searchParams } = new URL(req.url);
  const journeyId = searchParams.get("journeyId");
  const candidateId = searchParams.get("candidateId") ?? session.user.id;

  const filter: Record<string, unknown> = { candidate: candidateId };
  if (journeyId) filter.journey = journeyId;

  const profile = await CandidateProfile.findOne(filter).lean();

  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  return NextResponse.json({ profile });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const body = await req.json();
  const { journeyId, ...updates } = body;

  // Candidates can only update their own profile
  const candidateId =
    session.user.role === "candidate" ? session.user.id : (updates.candidateId ?? session.user.id);

  const profile = await CandidateProfile.findOneAndUpdate(
    { candidate: candidateId, journey: journeyId },
    updates,
    { new: true, upsert: true }
  );

  return NextResponse.json({ profile });
}
