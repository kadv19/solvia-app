import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { CrisisSession } from "@/lib/models/CrisisSession";

export async function POST(req: Request) {
    try {
        await connectDB();

        const { sessionId, userMessage } = await req.json();

        if (!sessionId || !userMessage) {
            return NextResponse.json(
                { error: "Session ID and user message required" },
                { status: 400 }
            );
        }

        // Get crisis session
        const crisisSession = await CrisisSession.findOne({ sessionId });

        if (!crisisSession) {
            return NextResponse.json(
                { error: "Crisis session not found" },
                { status: 404 }
            );
        }

        // Add user message to follow-up
        crisisSession.followUpMessages.push({
            role: 'user',
            content: userMessage,
            timestamp: new Date(),
        });

        // Check if user is satisfied
        const satisfactionKeywords = [
            'satisfied',
            'feeling better',
            'i\'m okay',
            'i\'m fine',
            'thank you',
            'that helped',
            'i feel better',
            'much better',
        ];

        const userMessageLower = userMessage.toLowerCase();
        const isSatisfied = satisfactionKeywords.some(keyword =>
            userMessageLower.includes(keyword)
        );

        if (isSatisfied) {
            crisisSession.satisfied = true;
        }

        // Generate AI response based on context
        const emotionContext = crisisSession.emotionReadings.length > 0
            ? crisisSession.emotionReadings[crisisSession.emotionReadings.length - 1].emotion
            : 'unknown';

        const avgHeartRate = crisisSession.heartRateReadings.length > 0
            ? Math.round(
                crisisSession.heartRateReadings.reduce((sum: number, r: any) => sum + r.value, 0) /
                crisisSession.heartRateReadings.length
            )
            : null;

        // Generate contextual response
        const response = await generateSupportiveResponse(
            userMessage,
            emotionContext,
            avgHeartRate,
            crisisSession.interventionType,
            isSatisfied
        );

        // Add assistant message
        crisisSession.followUpMessages.push({
            role: 'assistant',
            content: response,
            timestamp: new Date(),
        });

        await crisisSession.save();

        return NextResponse.json({
            response,
            satisfied: crisisSession.satisfied,
        });
    } catch (error: any) {
        console.error("Error in follow-up:", error);
        return NextResponse.json(
            { error: "Failed to process follow-up", details: error.message },
            { status: 500 }
        );
    }
}

async function generateSupportiveResponse(
    userMessage: string,
    emotion: string,
    heartRate: number | null,
    interventionType: string,
    isSatisfied: boolean
): Promise<string> {
    // If user is satisfied, provide closing message
    if (isSatisfied) {
        return "I'm so glad to hear that you're feeling better. Remember, I'm always here if you need support. You've shown great strength today. Take care of yourself. 💙";
    }

    // Call Gemini API for contextual response
    try {
        const context = `
You are a compassionate crisis support assistant. A user in distress has just completed a ${interventionType} exercise.
Their detected emotion was: ${emotion}
${heartRate ? `Their heart rate was: ${heartRate} BPM` : ''}

User's message: "${userMessage}"

Provide a brief, empathetic response (2-3 sentences) that:
1. Acknowledges their feelings
2. Offers gentle encouragement
3. Asks how they're feeling now or if they'd like to try something else

Be warm, supportive, and non-judgmental.
`;

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: context }] }],
                }),
            }
        );

        const data = await response.json();
        const aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (aiResponse) {
            return aiResponse;
        }
    } catch (error) {
        console.error("Gemini API error:", error);
    }

    // Fallback responses based on emotion
    const fallbackResponses: Record<string, string> = {
        sad: "I hear you, and it's okay to feel this way. You're not alone in this. How are you feeling right now after the exercise?",
        angry: "It's completely valid to feel frustrated. You've taken a brave step by reaching out. Would you like to talk about what's on your mind?",
        fear: "I understand that you're feeling scared. That takes courage to acknowledge. Take a deep breath. How can I support you right now?",
        happy: "I'm glad to see some positive feelings emerging. How are you feeling overall? Is there anything else you'd like to talk about?",
        neutral: "Thank you for sharing. How are you feeling after the exercise? I'm here to listen and support you.",
    };

    return fallbackResponses[emotion] || fallbackResponses.neutral;
}
