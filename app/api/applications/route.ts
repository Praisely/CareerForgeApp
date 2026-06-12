import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Application from "@/models/Application";
import { generateCandidateSummary } from "@/lib/ai";
import { z } from "zod";

const ApplicationSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  currentJobTitle: z.string().min(2),
  yearsOfExperience: z.number().min(0),
  careerGoal: z.string().min(10),
  cvUrl: z.string().url(),
  cvFileName: z.string(),
  identityType: z.enum(["sa_id", "passport"]),
  identityNumber: z.string().min(6),
  countryOfResidence: z.string().min(2),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

    const body = await req.json();
    const data = ApplicationSchema.parse(body);

    await connectDB();

    const existing = await Application.findOne({
      candidate: session.user.id,
      status: { $in: ["submitted", "accepted"] },
    });
    if (existing) {
      return NextResponse.json({ error: "You already have an active application" }, { status: 409 });
    }

    const application = await Application.create({
      ...data,
      candidate: session.user.id,
      linkedinUrl: data.linkedinUrl || undefined,
    });

    // Generate AI summary in background
    generateCandidateSummary({
      name: data.fullName,
      currentJobTitle: data.currentJobTitle,
      yearsOfExperience: data.yearsOfExperience,
      careerGoal: data.careerGoal,
    })
      .then(async (summary) => {
        await Application.findByIdAndUpdate(application._id, {
          aiSummary: { ...summary, generatedAt: new Date() },
        });
      })
      .catch(console.error);

    return NextResponse.json({ application }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.errors }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = parseInt(searchParams.get("limit") ?? "20");

    const filter: Record<string, unknown> =
      session.user.role === "candidate" ? { candidate: session.user.id } : {};

    if (status) filter.status = status;

    const [applications, total] = await Promise.all([
      Application.find(filter)
        .populate("candidate", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Application.countDocuments(filter),
    ]);

    return NextResponse.json({ applications, total, page, limit });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
