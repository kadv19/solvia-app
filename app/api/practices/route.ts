import { NextRequest, NextResponse } from "next/server";
import { practices } from "@/lib/data/practices";

export async function GET(request: NextRequest) {
    try {
        // Optionally filter by category or difficulty
        const searchParams = request.nextUrl.searchParams;
        const category = searchParams.get("category");
        const difficulty = searchParams.get("difficulty");

        let filteredPractices = practices;

        if (category) {
            filteredPractices = filteredPractices.filter(
                (p) => p.category === category
            );
        }

        if (difficulty) {
            const difficultyNum = parseInt(difficulty);
            filteredPractices = filteredPractices.filter(
                (p) => p.difficulty === difficultyNum
            );
        }

        return NextResponse.json({
            practices: filteredPractices,
            total: filteredPractices.length,
        });
    } catch (error) {
        console.error("Error fetching practices:", error);
        return NextResponse.json(
            { error: "Failed to fetch practices" },
            { status: 500 }
        );
    }
}
