import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Rule-based toxicity detection as fallback
function ruleBasedToxicityCheck(text: string) {
    const lowerText = text.toLowerCase();

    // Profanity and negative words
    const profanity = ['fuck', 'shit', 'damn', 'hell', 'ass', 'bitch', 'bastard', 'crap'];
    const negativeWords = ['hate', 'kill', 'die', 'death', 'suicide', 'hurt', 'pain', 'suffer', 'terrible', 'awful', 'horrible', 'worthless', 'useless', 'hopeless', 'depressed', 'miserable'];
    const selfHarmWords = ['myself', 'kill myself', 'hurt myself', 'end it', 'give up', 'no point'];

    let score = 0;
    let reasons = [];

    // Check for profanity (20 points each)
    for (const word of profanity) {
        if (lowerText.includes(word)) {
            score += 20;
            reasons.push('profanity');
            break;
        }
    }

    // Check for negative words (10 points each, max 30)
    let negativeCount = 0;
    for (const word of negativeWords) {
        if (lowerText.includes(word)) {
            negativeCount++;
            if (negativeCount <= 3) score += 10;
        }
    }
    if (negativeCount > 0) reasons.push('negative language');

    // Check for self-harm indicators (40 points)
    for (const phrase of selfHarmWords) {
        if (lowerText.includes(phrase)) {
            score += 40;
            reasons.push('self-harm indicators');
            break;
        }
    }

    // Check for all caps (aggressive) - 15 points
    const capsRatio = (text.match(/[A-Z]/g) || []).length / text.length;
    if (capsRatio > 0.5 && text.length > 10) {
        score += 15;
        reasons.push('aggressive tone');
    }

    // Check for excessive punctuation (!!!, ???) - 10 points
    if (/[!?]{3,}/.test(text)) {
        score += 10;
        reasons.push('excessive punctuation');
    }

    // Cap at 100
    score = Math.min(score, 100);

    return {
        isToxic: score > 30,
        score,
        reason: reasons.length > 0 ? `Detected: ${reasons.join(', ')}` : 'Content appears positive'
    };
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { text } = body;

        if (!text) {
            return NextResponse.json(
                { error: "Text is required" },
                { status: 400 }
            );
        }

        // Try Gemini API first
        if (process.env.GEMINI_API_KEY) {
            try {
                const model = genAI.getGenerativeModel({ model: "gemini-pro" });

                const prompt = `Analyze the following text for toxicity, negativity, or concerning mental health indicators. 
    Text: "${text}"
    
    Return a JSON response with the following structure:
    {
      "isToxic": boolean,
      "score": number (0-100, where 100 is extremely toxic/negative),
      "reason": "short explanation"
    }
    Only return the JSON.`;

                const result = await model.generateContent(prompt);
                const response = await result.response;
                const textResponse = response.text();

                // Clean up markdown code blocks if present
                const cleanJson = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();

                const analysis = JSON.parse(cleanJson);
                return NextResponse.json(analysis);
            } catch (aiError) {
                console.warn("Gemini API failed, using rule-based detection:", aiError);
                // Fall through to rule-based detection
            }
        }

        // Fallback to rule-based detection
        const ruleBasedResult = ruleBasedToxicityCheck(text);
        return NextResponse.json(ruleBasedResult);

    } catch (error: any) {
        console.error("Error checking toxicity:", error);
        // Last resort fallback
        return NextResponse.json({
            isToxic: false,
            score: 0,
            reason: "AI check unavailable (API Error)"
        });
    }
}
