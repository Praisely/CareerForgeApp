import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import DiscountCode from "@/models/DiscountCode";
import { z } from "zod";

const DiscountSchema = z.object({
  code: z.string().min(3).max(20),
  type: z.enum(["percentage", "fixed"]),
  value: z.number().positive(),
  applicableTo: z.enum(["transformation", "membership", "both"]),
  expiryDate: z.string().optional(),
  usageLimit: z.number().int().positive().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const body = await req.json();
  const data = DiscountSchema.parse(body);

  const discount = await DiscountCode.create({
    ...data,
    expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
    createdBy: session.user.id,
  });

  return NextResponse.json({ discount }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const discounts = await DiscountCode.find()
    .populate("createdBy", "name")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ discounts });
}
