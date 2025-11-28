import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import ChatSession from "@/lib/models/ChatSession";

const N8N_WEBHOOK_URL =
  "https://n8n.digitalsignageindia.co.in/webhook/45370f92-22f9-4313-b8cc-cbdef8fd2212";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  console.log("POST /api/chat/send-message - Session:", JSON.stringify(session, null, 2));

  if (!session || !session.user) {
    console.log("POST /api/chat/send-message - Unauthorized");
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { message } = body;
    let { sessionId } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    // Create session if not exists
    if (!sessionId || sessionId === "undefined") {
      const newSession = await ChatSession.create({
        userId: session.user.id,
        messages: [],
        status: "active",
      });
      sessionId = newSession._id;
    }

    // Save user message
    await ChatSession.findByIdAndUpdate(sessionId, {
      $push: {
        messages: {
          role: "user",
          content: message,
          timestamp: new Date(),
        },
      },
    });

    // Fetch recent history for context
    const recentSession = await ChatSession.findById(sessionId);
    const recentMessages = recentSession ? recentSession.messages.slice(-5) : [];
    const historyText = recentMessages
      .map((m: any) => `${m.role === "user" ? "User" : "AI"}: ${m.content}`)
      .join("\n");

    console.log("Sending to n8n:", message);
    console.log("n8n webhook URL:", N8N_WEBHOOK_URL);

    // Call n8n webhook
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: `
[SYSTEM INSTRUCTION: You are an AI therapist. You MUST follow these 4 Core Principles in EVERY response:
1. Match work with individual strengths and needs: Consider capacity, strengths, and mental health.
2. Give real authority along with responsibility: Encourage decision-making power and autonomy.
3. Recognise sincere effort and use a strength-based approach: Value effort, not just outcomes. Design roles based on strengths.
4. Ensure transparent safety policies: Prioritize safety, trust, and dignity, especially for women and neurodivergent individuals.

PREVIOUS CONTEXT:
${historyText}
]

User Message: ${message}`,
        sessionId: sessionId,
        userId: session.user.id,
        timestamp: new Date().toISOString(),
      }),
    });

    console.log("n8n response status:", response.status);
    console.log("n8n response ok:", response.ok);
    console.log("n8n response headers:", Object.fromEntries(response.headers.entries()));

    let aiResponseText = "";
    let data: any = {};
    let n8nFailed = false;

    if (response.ok) {
      const text = await response.text();
      console.log("n8n raw response text:", text);
      console.log("n8n response text length:", text.length);

      if (text && text.trim().length > 0) {
        try {
          data = JSON.parse(text);
          console.log("n8n parsed data:", data);
          aiResponseText = data.output || data.message || data.reply || data.response || "";

          if (!aiResponseText) {
            console.warn("n8n returned JSON but no recognizable response field");
            n8nFailed = true;
          }
        } catch (e) {
          console.error("Failed to parse n8n JSON:", e);
          console.log("Using raw text as response");
          // If it's just text, use it
          aiResponseText = text.trim();
        }
      } else {
        console.warn("n8n returned empty response body");
        n8nFailed = true;
      }
    } else {
      console.error("n8n error status:", response.status);
      const errorText = await response.text();
      console.error("n8n error body:", errorText);
      n8nFailed = true;
    }

    // If n8n failed, provide a helpful fallback response
    if (!aiResponseText || n8nFailed) {
      console.log("Using fallback response - n8n integration issue");
      aiResponseText = `Hello! I'm here to support you. However, I'm currently experiencing some technical difficulties connecting to my AI backend (n8n workflow). 

While this is being resolved, I can still help you with:
- Logging your mood and activities
- Accessing mindfulness practices
- Playing anxiety-relief games
- Connecting with voice therapy

Please try the voice therapy feature for real-time AI conversation, or contact support if you need immediate assistance.`;
    }

    // Save AI response
    await ChatSession.findByIdAndUpdate(sessionId, {
      $push: {
        messages: {
          role: "assistant",
          content: aiResponseText,
          timestamp: new Date(),
        },
      },
    });

    return NextResponse.json({
      message: "Message sent",
      response: aiResponseText,
      sessionId: sessionId,
    });
  } catch (error) {
    console.error("Error in send-message API:", error);
    return NextResponse.json(
      { error: "Internal server error", details: String(error) },
      { status: 500 }
    );
  }
}