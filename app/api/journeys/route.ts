import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Journey from "@/models/Journey";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const filter =
    session.user.role === "candidate"
      ? { candidate: session.user.id }
      : {};

  const journeys = await Journey.find(filter)
    .populate("candidate", "name email")
    .populate("application", "currentJobTitle careerGoal cvUrl")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ journeys });
}
