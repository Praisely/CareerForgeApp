import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Deliverable from "@/models/Deliverable";
import Notification from "@/models/Notification";
import { z } from "zod";

const ReviewSchema = z.object({
  action: z.enum(["approve", "request_revision"]),
  revisionNote: z.string().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const body = await req.json();
  const { action, revisionNote } = ReviewSchema.parse(body);

  const deliverable = await Deliverable.findById(params.id);
  if (!deliverable) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (deliverable.candidate.toString() !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (deliverable.type !== "cv") {
    return NextResponse.json({ error: "Only CVs require approval" }, { status: 400 });
  }

  // Check if revision already used
  if (action === "request_revision") {
    const existingRevision = await Deliverable.findOne({
      journey: deliverable.journey,
      type: "cv",
      status: "revision_requested",
    });
    if (existingRevision) {
      return NextResponse.json({ error: "You have already used your one revision request" }, { status: 400 });
    }

    deliverable.status = "revision_requested";
    deliverable.revisionRequestedAt = new Date();
    deliverable.revisionNote = revisionNote;
    await deliverable.save();

    await Notification.create({
      recipient: deliverable.uploadedBy,
      type: "revision_requested",
      title: "CV Revision Requested",
      message: `A candidate has requested a revision on their CV. Note: ${revisionNote ?? "No note provided"}`,
    });
  } else {
    deliverable.status = "approved";
    deliverable.approvedAt = new Date();
    await deliverable.save();

    await Notification.create({
      recipient: deliverable.uploadedBy,
      type: "deliverable_approved",
      title: "CV Approved",
      message: "The candidate has approved their professional CV.",
    });
  }

  return NextResponse.json({ deliverable });
}
