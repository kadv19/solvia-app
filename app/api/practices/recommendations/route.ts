import { NextRequest, NextResponse } from "next/server";
import { getRecommendations, QuizScores } from "@/lib/practice-recommender";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { scores, userLevel = 1 } = body;

        if (!scores) {
            return NextResponse.json(
                { error: "Quiz scores are required" },
                { status: 400 }
            );
        }

        // Get personalized recommendations
        const recommendations = getRecommendations(scores as QuizScores, userLevel);

        return NextResponse.json({
            recommendations,
            message: `Found ${recommendations.length} areas for improvement`,
        });
    } catch (error) {
        console.error("Error generating recommendations:", error);
        return NextResponse.json(
            { error: "Failed to generate recommendations" },
            { status: 500 }
        );
    }
}
