import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { CrisisSession } from "@/lib/models/CrisisSession";

export async function POST(req: Request) {
    try {
        await connectDB();

        const data = await req.json();
        const {
            sessionId,
            detectedKeyword,
            emotionReadings,
            heartRateReadings,
            interventionType,
            userId
        } = data;

        // Create or update crisis session
        const crisisSession = await CrisisSession.findOneAndUpdate(
            { sessionId },
            {
                $set: {
                    detectedKeyword,
                    interventionType,
                    userId: userId || 'anonymous',
                },
                $push: {
                    emotionReadings: { $each: emotionReadings || [] },
                    heartRateReadings: { $each: heartRateReadings || [] },
                },
            },
            { upsert: true, new: true }
        );

        return NextResponse.json({
            success: true,
            sessionId: crisisSession.sessionId,
        });
    } catch (error: any) {
        console.error("Error saving crisis session:", error);
        return NextResponse.json(
            { error: "Failed to save crisis session", details: error.message },
            { status: 500 }
        );
    }
}

export async function GET(req: Request) {
    try {
        await connectDB();

        const { searchParams } = new URL(req.url);
        const sessionId = searchParams.get('sessionId');

        if (!sessionId) {
            return NextResponse.json(
                { error: "Session ID required" },
                { status: 400 }
            );
        }

        const crisisSession = await CrisisSession.findOne({ sessionId });

        if (!crisisSession) {
            return NextResponse.json(
                { error: "Crisis session not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(crisisSession);
    } catch (error: any) {
        console.error("Error retrieving crisis session:", error);
        return NextResponse.json(
            { error: "Failed to retrieve crisis session", details: error.message },
            { status: 500 }
        );
    }
}
