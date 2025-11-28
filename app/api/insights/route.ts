import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import ChatSession from "@/lib/models/ChatSession";

interface QuizScore {
    category: string;
    score: number;
}

interface UserActivity {
    type: string;
    timestamp: Date;
    moodScore?: number;
}

export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { quizScores, activities, practiceCompletions } = body;

        const insights: Array<{
            title: string;
            description: string;
            type: "positive" | "neutral" | "suggestion";
            priority: "high" | "medium" | "low";
        }> = [];

        await dbConnect();

        // 1. Analyze Chat History (New)
        // Fetch the most recent active chat session
        const recentSession = await ChatSession.findOne({
            userId: session.user.id
        }).sort({ updatedAt: -1 });

        if (recentSession && recentSession.messages && recentSession.messages.length > 0) {
            // Get last 5 user messages
            const userMessages = recentSession.messages
                .filter((m: any) => m.role === "user")
                .slice(-5)
                .map((m: any) => m.content.toLowerCase());

            const combinedText = userMessages.join(" ");

            // Simple keyword analysis for insights
            if (combinedText.includes("anxiety") || combinedText.includes("anxious") || combinedText.includes("worry")) {
                insights.push({
                    title: "Managing Anxiety 🛡️",
                    description: "I've noticed you've mentioned feeling anxious. Try the 'Box Breathing' exercise in the Practices section to help calm your nervous system.",
                    type: "suggestion",
                    priority: "high"
                });
            }

            if (combinedText.includes("sad") || combinedText.includes("depressed") || combinedText.includes("lonely")) {
                insights.push({
                    title: "Emotional Support 💙",
                    description: "It sounds like you're going through a tough time. Remember to be kind to yourself. A short 'Loving Kindness' meditation might offer some comfort.",
                    type: "suggestion",
                    priority: "high"
                });
            }

            if (combinedText.includes("stress") || combinedText.includes("overwhelmed")) {
                insights.push({
                    title: "Stress Relief 🌿",
                    description: "High stress can be exhausting. Consider taking a 5-minute break to do the 'Grounding' exercise to center yourself.",
                    type: "suggestion",
                    priority: "medium"
                });
            }

            if (combinedText.includes("happy") || combinedText.includes("good") || combinedText.includes("great")) {
                insights.push({
                    title: "Celebrating Positivity ✨",
                    description: "It's great to hear you're feeling good! Noting down what went well in the Journal can help you build resilience for the future.",
                    type: "positive",
                    priority: "medium"
                });
            }
        }

        // 2. Analyze Quiz Scores
        if (quizScores && quizScores.length > 0) {
            const avgScore = quizScores.reduce((sum: number, s: QuizScore) => sum + s.score, 0) / quizScores.length;

            if (avgScore >= 75) {
                insights.push({
                    title: "Strong Wellness Foundation 🌟",
                    description: "Your quiz results show excellent wellness habits. Keep maintaining this balance!",
                    type: "positive",
                    priority: "high",
                });
            } else if (avgScore < 50) {
                insights.push({
                    title: "Wellness Focus Needed 🌱",
                    description: "Your recent quiz scores suggest some areas need attention. Small daily practices can make a big difference.",
                    type: "suggestion",
                    priority: "high",
                });
            }

            // Find weakest area
            const weakest = quizScores.reduce((min: QuizScore, s: QuizScore) => s.score < min.score ? s : min);
            if (weakest.score < 60) {
                insights.push({
                    title: `Focus on ${weakest.category} 🎯`,
                    description: `Your ${weakest.category} score is ${weakest.score}%. I recommend trying a practice specifically for ${weakest.category}.`,
                    type: "suggestion",
                    priority: "high",
                });
            }
        }

        // 3. Analyze Practice Completions
        if (practiceCompletions && practiceCompletions.todayCompletions > 0) {
            insights.push({
                title: "Daily Goal Met! 🎉",
                description: `You've completed ${practiceCompletions.todayCompletions} practice(s) today. Great job showing up for yourself.`,
                type: "positive",
                priority: "high",
            });
        }

        // 4. Analyze Mood Trends
        if (activities && activities.length > 0) {
            const moodActivities = activities.filter((a: UserActivity) => a.type === "mood" && a.moodScore);
            if (moodActivities.length >= 3) {
                const recentMoods = moodActivities.slice(0, 7).map((a: UserActivity) => a.moodScore || 0);
                const avgMood = recentMoods.reduce((sum: number, m: number) => sum + m, 0) / recentMoods.length;

                if (avgMood < 50) {
                    insights.push({
                        title: "Mood Check-in 💙",
                        description: "Your recent mood logs indicate you might be feeling low. Would you like to chat about it?",
                        type: "suggestion",
                        priority: "high",
                    });
                }
            }
        }

        // 5. Fallback - ONLY if absolutely no data
        if (insights.length === 0) {
            insights.push({
                title: "Waiting for Data 📊",
                description: "Complete a wellness quiz, log your mood, or chat with me to receive personalized insights tailored to your needs.",
                type: "neutral",
                priority: "low",
            });
        }

        // Sort by priority and return top 3
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const sortedInsights = insights
            .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
            .slice(0, 3);

        return NextResponse.json({ insights: sortedInsights });
    } catch (error) {
        console.error("Error generating insights:", error);
        return NextResponse.json(
            { error: "Failed to generate insights" },
            { status: 500 }
        );
    }
}
