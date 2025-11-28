import { NextResponse } from "next/server";
import { AccessToken } from "livekit-server-sdk";

export async function GET(request: Request) {
    const roomName = "therapy-room-" + Math.random().toString(36).substring(7);
    const participantName = "User-" + Math.random().toString(36).substring(7);

    if (!process.env.LIVEKIT_API_KEY || !process.env.LIVEKIT_API_SECRET || !process.env.LIVEKIT_URL) {
        return NextResponse.json(
            { error: "Server misconfigured" },
            { status: 500 }
        );
    }

    try {
        const at = new AccessToken(
            process.env.LIVEKIT_API_KEY,
            process.env.LIVEKIT_API_SECRET,
            {
                identity: participantName,
                ttl: "10m",
            }
        );

        at.addGrant({ roomJoin: true, room: roomName, canPublish: true, canSubscribe: true });

        return NextResponse.json({
            accessToken: await at.toJwt(),
            url: process.env.LIVEKIT_URL,
        });
    } catch (error) {
        console.error("Token generation error:", error);
        return NextResponse.json(
            { error: "Failed to generate token" },
            { status: 500 }
        );
    }
}
