import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import ChatSession from "@/lib/models/ChatSession";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  console.log("POST /api/chat/sessions - Session:", JSON.stringify(session, null, 2));

  if (!session || !session.user) {
    console.log("POST /api/chat/sessions - Unauthorized");
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await dbConnect();

    // Create new session
    const newSession = await ChatSession.create({
      userId: session.user.id,
      messages: [],
      status: "active",
    });

    return NextResponse.json({
      sessionId: newSession._id,
      session: newSession,
    });
  } catch (error) {
    console.error("Error creating chat session:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  console.log("GET /api/chat/sessions - Session:", JSON.stringify(session, null, 2));

  if (!session || !session.user) {
    console.log("GET /api/chat/sessions - Unauthorized");
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    await dbConnect();

    const sessions = await ChatSession.find({ userId: session.user.id })
      .sort({ updatedAt: -1 })
      .limit(20);

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error("Error fetching chat sessions:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}