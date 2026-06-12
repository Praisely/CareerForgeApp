import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Deliverable from "@/models/Deliverable";
import Journey from "@/models/Journey";
import Notification from "@/models/Notification";
import { z } from "zod";

const UploadSchema = z.object({
  journeyId: z.string(),
  candidateId: z.string(),
  type: z.enum(["cv", "linkedin", "branding", "gap_analysis", "consultation_report", "supporting"]),
  fileUrl: z.string().url(),
  fileName: z.string(),
  fileSize: z.number().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const body = await req.json();
  const data = UploadSchema.parse(body);

  // Determine version number
  const existingCount = await Deliverable.countDocuments({
    journey: data.journeyId,
    type: data.type,
  });

  // Check if full payment received for releasing documents
  const journey = await Journey.findById(data.journeyId);
  const isGapDoc = ["gap_analysis", "consultation_report", "supporting"].includes(data.type);
  const isFullyPaid = journey?.finalPaymentPaidAt != null;

  const status = isGapDoc && !isFullyPaid ? "locked" : "released";

  const deliverable = await Deliverable.create({
    candidate: data.candidateId,
    journey: data.journeyId,
    type: data.type,
    versionNumber: existingCount + 1,
    fileUrl: data.fileUrl,
    fileName: data.fileName,
    fileSize: data.fileSize,
    status: data.type === "cv" ? "pending_approval" : status,
    uploadedBy: session.user.id,
    releasedAt: status === "released" ? new Date() : undefined,
  });

  if (deliverable.status === "pending_approval") {
    await Notification.create({
      recipient: data.candidateId,
      type: "deliverable_uploaded",
      title: "Your CV is Ready",
      message: `Your professional CV (v${deliverable.versionNumber}) has been uploaded. Please review and approve it.`,
      link: "/dashboard/deliverables",
    });
  }

  return NextResponse.json({ deliverable }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();

  const { searchParams } = new URL(req.url);
  const journeyId = searchParams.get("journeyId");

  const filter: Record<string, unknown> = {};
  if (journeyId) filter.journey = journeyId;
  if (session.user.role === "candidate") {
    filter.candidate = session.user.id;
    filter.status = { $in: ["released", "pending_approval", "approved", "revision_requested"] };
  }

  const deliverables = await Deliverable.find(filter)
    .populate("uploadedBy", "name")
    .sort({ type: 1, versionNumber: -1 })
    .lean();

  return NextResponse.json({ deliverables });
}
