import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import InternalNote from "@/models/InternalNote";
import { z } from "zod";

const NoteSchema = z.object({
  candidateId: z.string(),
  journeyId: z.string().optional(),
  content: z.string().min(1),
  attachments: z.array(z.object({ fileUrl: z.string(), fileName: z.string(), fileSize: z.number().optional() })).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const body = await req.json();
  const data = NoteSchema.parse(body);

  const note = await InternalNote.create({
    candidate: data.candidateId,
    journey: data.journeyId,
    author: session.user.id,
    content: data.content,
    attachments: data.attachments ?? [],
  });

  return NextResponse.json({ note }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const { searchParams } = new URL(req.url);
  const candidateId = searchParams.get("candidateId");
  const journeyId = searchParams.get("journeyId");

  const filter: Record<string, unknown> = {};
  if (candidateId) filter.candidate = candidateId;
  if (journeyId) filter.journey = journeyId;

  const notes = await InternalNote.find(filter)
    .populate("author", "name")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ notes });
}
