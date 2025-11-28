import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/db";
import ChatSession from "@/lib/models/ChatSession";

const N8N_WEBHOOK_URL =
  "https://n8n.digitalsignageindia.co.in/webhook/45370f92-22f9-4313-b8cc-cbdef8fd2212";

export async function POST(
  req: NextRequest,
  { params }: { params: { sessionId: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { sessionId } = params;
    const body = await req.json();
    const { message } = body;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const chatSession = await ChatSession.findOne({
      _id: sessionId,
      userId: session.user.id,
    });

    if (!chatSession) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    // 1. Save User Message
    const userMessage = {
      role: "user",
      content: message,
      timestamp: new Date(),
    };
    chatSession.messages.push(userMessage);
    await chatSession.save();

    // 2. Call n8n Webhook
    let aiResponseText = "I'm sorry, I couldn't process that.";
    try {
      const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: message,
          userId: session.user.id,
          sessionId: sessionId,
          timestamp: new Date().toISOString(),
        }),
      });

      if (n8nResponse.ok) {
        const data = await n8nResponse.json();
        // Assuming n8n returns { output: "text" } or similar. 
        // Adjust based on actual n8n response structure. 
        // The previous proxy code just returned 'data', so we'll assume data contains the text or is the text.
        // Let's assume data.output or data.message or just data.
        // For safety, let's stringify if it's an object, or use a specific field if known.
        // The previous code logged "n8n response:", data.
        // I'll assume it returns a JSON with a message/output field.
        // If I look at `app/api/chat/send-message.ts`, it just returns `data`.
        // I'll assume `data.output` or `data.text` is the content.
        // If not, I'll use JSON.stringify(data).
        aiResponseText = data.output || data.message || data.text || (typeof data === 'string' ? data : JSON.stringify(data));
      } else {
        console.error("n8n error:", await n8nResponse.text());
      }
    } catch (n8nError) {
      console.error("n8n fetch error:", n8nError);
    }

    // 3. Save AI Message
    const aiMessage = {
      role: "assistant",
      content: aiResponseText,
      timestamp: new Date(),
    };
    chatSession.messages.push(aiMessage);
    await chatSession.save();

    return NextResponse.json(aiMessage);
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}