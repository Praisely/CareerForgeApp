import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import Journey from "@/models/Journey";
import Notification from "@/models/Notification";
import { z } from "zod";

const ReviewSchema = z.object({
  action: z.enum(["accept", "reject"]),
});

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  await connectDB();
  const app = await Application.findById(params.id)
    .populate("candidate", "name email phone")
    .populate("reviewedBy", "name")
    .lean();

  if (!app) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isOwner = app.candidate._id?.toString() === session.user.id;
  const isSpecialist = ["specialist", "admin"].includes(session.user.role);

  if (!isOwner && !isSpecialist) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Specialists see AI summary; candidates do not
  if (!isSpecialist) {
    const { aiSummary: _omit, ...rest } = app as typeof app & { aiSummary?: unknown };
    return NextResponse.json({ application: rest });
  }

  return NextResponse.json({ application: app });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const body = await req.json();
  const { action } = ReviewSchema.parse(body);

  const application = await Application.findById(params.id);
  if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });

  if (action === "reject") {
    application.status = "rejected";
    application.rejectedAt = new Date();
    application.reviewedBy = session.user.id as unknown as typeof application.reviewedBy;
    await application.save();

    await Notification.create({
      recipient: application.candidate,
      type: "application_rejected",
      title: "Application Update",
      message: "Unfortunately we are unable to consider your application at this stage. We will keep your application for future consideration.",
    });

    return NextResponse.json({ application });
  }

  // Accept
  application.status = "accepted";
  application.acceptedAt = new Date();
  application.reviewedBy = session.user.id as unknown as typeof application.reviewedBy;
  await application.save();

  // Create a journey
  const journeyCount = await Journey.countDocuments({ candidate: application.candidate });
  await Journey.create({
    candidate: application.candidate,
    application: application._id,
    journeyNumber: journeyCount + 1,
    primaryTargetRole: application.careerGoal,
    status: "deposit_pending",
  });

  await Notification.create({
    recipient: application.candidate,
    type: "application_accepted",
    title: "Application Accepted!",
    message: "Congratulations! Your application has been accepted. Please proceed with payment to begin your transformation journey.",
    link: "/dashboard/payment",
  });

  return NextResponse.json({ application });
}
