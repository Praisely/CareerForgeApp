import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Journey from "@/models/Journey";
import { z } from "zod";

const StatusSchema = z.object({
  status: z.enum([
    "deposit_pending",
    "assessment_pending",
    "consultation_scheduled",
    "consultation_complete",
    "final_payment_pending",
    "phase2_in_progress",
    "phase2_review",
    "phase3_in_progress",
    "completed",
    "membership_active",
    "dormant",
    "terminated",
  ]),
  consultation: z
    .object({
      scheduledAt: z.string().optional(),
      teamsLink: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const body = await req.json();
  const { status, consultation } = StatusSchema.parse(body);

  const update: Record<string, unknown> = { status };
  if (consultation) {
    if (consultation.scheduledAt) update["consultation.scheduledAt"] = new Date(consultation.scheduledAt);
    if (consultation.teamsLink) update["consultation.teamsLink"] = consultation.teamsLink;
    if (consultation.notes) update["consultation.notes"] = consultation.notes;
  }

  const journey = await Journey.findByIdAndUpdate(params.id, update, { new: true });
  if (!journey) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ journey });
}
