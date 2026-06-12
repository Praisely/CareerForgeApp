import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import JobAssessment from "@/models/JobAssessment";
import { z } from "zod";

const OutcomeSchema = z.object({
  outcome: z.enum([
    "pending",
    "applied",
    "no_response",
    "rejected",
    "interview_invited",
    "final_interview",
    "offer_received",
    "offer_accepted",
  ]),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const body = await req.json();
  const { outcome } = OutcomeSchema.parse(body);

  const assessment = await JobAssessment.findOneAndUpdate(
    { _id: params.id, candidate: session.user.id },
    { outcome },
    { new: true }
  );

  if (!assessment) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ assessment });
}
