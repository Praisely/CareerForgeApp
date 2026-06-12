import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017/careerforge";

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const UserModel = (await import("../models/User")).default;

  // Create admin/specialist
  const existing = await UserModel.findOne({ email: "specialist@careerforge.co.za" });
  if (!existing) {
    await UserModel.create({
      name: "Career Specialist",
      email: "specialist@careerforge.co.za",
      password: await bcrypt.hash("specialist123", 12),
      role: "specialist",
    });
    console.log("Created specialist: specialist@careerforge.co.za / specialist123");
  }

  // Create test candidate
  const candidate = await UserModel.findOne({ email: "candidate@example.com" });
  if (!candidate) {
    await UserModel.create({
      name: "Jane Candidate",
      email: "candidate@example.com",
      password: await bcrypt.hash("candidate123", 12),
      role: "candidate",
    });
    console.log("Created candidate: candidate@example.com / candidate123");
  }

  await mongoose.disconnect();
  console.log("Seeding complete.");
}

seed().catch(console.error);
