import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/lib/models/User";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    console.log("📝 Registration request started");
    const body = await req.json();
    const { name, email, password } = body;
    console.log("📝 Payload received:", { name, email, hasPassword: !!password });

    if (!name || !email || !password) {
      console.log("❌ Missing fields");
      return NextResponse.json(
        { message: "Please provide all fields" },
        { status: 400 }
      );
    }

    console.log("🔌 Connecting to database...");
    await dbConnect();
    console.log("✅ Database connected");

    console.log("🔍 Checking for existing user...");
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("❌ User already exists");
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    console.log("🔐 Hashing password...");
    const hashedPassword = await bcrypt.hash(password, 10);

    console.log("👤 Creating user...");
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });
    console.log("✅ User created successfully:", user._id);

    return NextResponse.json(
      { message: "User created successfully", user: { id: user._id, name: user.name, email: user.email } },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("❌ Registration error details:", {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { message: "Server error: " + error.message, error },
      { status: 500 }
    );
  }
}
