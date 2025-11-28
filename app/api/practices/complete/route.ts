import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import UserPractice from "@/lib/models/UserPractice";

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { practiceId, difficulty, feedback } = body;
        const userId = session.user.id;

        if (!practiceId) {
            return NextResponse.json(
                { error: "practiceId is required" },
                { status: 400 }
            );
        }

        await dbConnect();

        // Check if already completed today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existingCompletion = await UserPractice.findOne({
            userId,
            practiceId,
            completedAt: { $gte: today },
        });

        if (existingCompletion) {
            return NextResponse.json(
                { message: "Practice already completed today", alreadyCompleted: true },
                { status: 200 }
            );
        }

        // Create new completion
        const completion = await UserPractice.create({
            userId,
            practiceId,
            difficulty,
            feedback,
            completedAt: new Date(),
        });

        // Calculate streak (simplified - you can enhance this)
        const recentCompletions = await UserPractice.find({ userId })
            .sort({ completedAt: -1 })
            .limit(30);

        let streak = 1;
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        // Check if user completed something yesterday
        const yesterdayCompletion = recentCompletions.find((c) => {
            const completionDate = new Date(c.completedAt);
            completionDate.setHours(0, 0, 0, 0);
            return completionDate.getTime() === yesterday.getTime();
        });

        if (yesterdayCompletion) {
            // Continue counting streak backwards
            for (let i = 2; i < 365; i++) {
                const checkDate = new Date(today);
                checkDate.setDate(checkDate.getDate() - i);
                const hasCompletion = recentCompletions.some((c) => {
                    const completionDate = new Date(c.completedAt);
                    completionDate.setHours(0, 0, 0, 0);
                    return completionDate.getTime() === checkDate.getTime();
                });
                if (hasCompletion) {
                    streak++;
                } else {
                    break;
                }
            }
        }

        return NextResponse.json({
            message: "Practice completed successfully!",
            completion,
            streak,
            xpEarned: 10, // You can make this dynamic based on practice
        });
    } catch (error) {
        console.error("Error completing practice:", error);
        return NextResponse.json(
            { error: "Failed to complete practice" },
            { status: 500 }
        );
    }
}
