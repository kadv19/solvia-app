import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import Mood from "@/lib/models/Mood";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get("limit") || "10");
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");

        await dbConnect();

        const query: any = { userId: session.user.id };
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        const moods = await Mood.find(query)
            .sort({ createdAt: -1 })
            .limit(limit);

        return NextResponse.json(moods);
    } catch (error) {
        console.error("Error fetching mood history:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
