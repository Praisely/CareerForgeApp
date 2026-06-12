import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import PricingConfig from "@/models/PricingConfig";
import { z } from "zod";

const PricingSchema = z.object({
  transformationPrice: z.number().positive(),
  depositAmount: z.number().positive(),
  membershipMonthlyPrice: z.number().positive(),
});

export async function GET() {
  await connectDB();

  const config = await PricingConfig.findOne().sort({ createdAt: -1 }).lean();

  if (!config) {
    return NextResponse.json({
      transformationPrice: 3000,
      depositAmount: 1500,
      membershipMonthlyPrice: 500,
      currency: "ZAR",
    });
  }

  return NextResponse.json(config);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["specialist", "admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await connectDB();

  const body = await req.json();
  const data = PricingSchema.parse(body);

  const config = await PricingConfig.create({ ...data, updatedBy: session.user.id });

  return NextResponse.json({ config }, { status: 201 });
}
