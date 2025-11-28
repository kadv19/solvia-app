import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({
        isAuthenticated: false,
        user: null,
      });
    }

    return NextResponse.json({
      isAuthenticated: true,
      user: session.user,
    });
  } catch (error) {
    console.error("Error getting auth session:", error);
    return NextResponse.json(
      { error: "Failed to get auth session" },
      { status: 500 }
    );
  }
}
