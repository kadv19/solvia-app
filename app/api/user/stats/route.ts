import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import UserPractice from "@/lib/models/UserPractice";

export async function GET(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const userId = session.user.id;

        await dbConnect();

        // Get all practice completions for this user
        const completions = await UserPractice.find({ userId }).sort({ completedAt: -1 });

        // Calculate streak
        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Group completions by date
        const completionsByDate = new Map<string, number>();
        completions.forEach((completion) => {
            const date = new Date(completion.completedAt);
            date.setHours(0, 0, 0, 0);
            const dateStr = date.toISOString();
            completionsByDate.set(dateStr, (completionsByDate.get(dateStr) || 0) + 1);
        });

        // Calculate consecutive days
        let currentDate = new Date(today);
        while (true) {
            const dateStr = currentDate.toISOString();
            if (completionsByDate.has(dateStr)) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }

        // Calculate total XP
        const totalXP = completions.length * 10; // 10 XP per practice

        // Calculate level (100 XP per level)
        const level = Math.floor(totalXP / 100) + 1;

        // Get today's completions
        const todayCompletions = completions.filter((c) => {
            const date = new Date(c.completedAt);
            date.setHours(0, 0, 0, 0);
            return date.getTime() === today.getTime();
        });

        return NextResponse.json({
            streak,
            totalXP,
            level,
            totalCompletions: completions.length,
            todayCompletions: todayCompletions.length,
            recentCompletions: completions.slice(0, 5),
        });
    } catch (error) {
        console.error("Error fetching user stats:", error);
        return NextResponse.json(
            { error: "Failed to fetch user stats" },
            { status: 500 }
        );
    }
}
