import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import Mood from "@/lib/models/Mood";
import { startOfWeek, startOfMonth, startOfYear, subDays } from "date-fns";

export async function GET(req: NextRequest) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const period = searchParams.get("period") || "week";

        await dbConnect();

        let startDate = new Date();
        if (period === "week") startDate = subDays(new Date(), 7);
        else if (period === "month") startDate = subDays(new Date(), 30);
        else if (period === "year") startDate = subDays(new Date(), 365);

        const moods = await Mood.find({
            userId: session.user.id,
            createdAt: { $gte: startDate },
        }).sort({ createdAt: 1 });

        if (moods.length === 0) {
            return NextResponse.json({
                average: 0,
                count: 0,
                highest: 0,
                lowest: 0,
                history: [],
            });
        }

        const total = moods.reduce((acc, curr) => acc + curr.score, 0);
        const average = Math.round(total / moods.length);
        const highest = Math.max(...moods.map((m) => m.score));
        const lowest = Math.min(...moods.map((m) => m.score));

        return NextResponse.json({
            average,
            count: moods.length,
            highest,
            lowest,
            history: moods.map((m) => ({
                _id: m._id,
                score: m.score,
                note: m.note,
                timestamp: m.createdAt,
            })),
        });
    } catch (error) {
        console.error("Error fetching mood stats:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
