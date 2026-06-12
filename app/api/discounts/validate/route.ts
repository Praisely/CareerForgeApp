import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import DiscountCode from "@/models/DiscountCode";

export async function POST(req: NextRequest) {
  await connectDB();

  const { code, applicableTo } = await req.json();

  const discount = await DiscountCode.findOne({
    code: code.toUpperCase(),
    isActive: true,
    $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }],
    $or: [{ usageLimit: null }, { $expr: { $lt: ["$usageCount", "$usageLimit"] } }],
  });

  if (!discount) {
    return NextResponse.json({ valid: false, error: "Invalid or expired discount code" });
  }

  if (discount.applicableTo !== "both" && discount.applicableTo !== applicableTo) {
    return NextResponse.json({ valid: false, error: "This code is not applicable to this service" });
  }

  return NextResponse.json({
    valid: true,
    type: discount.type,
    value: discount.value,
    code: discount.code,
  });
}
