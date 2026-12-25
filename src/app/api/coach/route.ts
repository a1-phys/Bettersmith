import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimAiRequest } from "@/lib/ai-quota";
import { getGeminiClient, GEMINI_MODEL, SAFETY_RULES } from "@/lib/gemini";
import { noticeText } from "@/lib/notices";

// Odd, so a trimmed history still starts with the user's turn.
const MAX_MESSAGES = 39;
const MAX_MESSAGE_LENGTH = 4000;

const COACH_SYSTEM_PROMPT =
  "You are the AI coach inside Bettersmith, a habit-tracking and self-improvement app. " +
  "Give supportive, specific, actionable coaching. Keep replies concise — a few sentences " +
  "unless the user asks for depth. Never invent data about the user's habits or history " +
  "that hasn't been shared with you in this conversation." +
  SAFETY_RULES;

type ChatMessage = { role: "user" | "assistant"; content: string };

function isChatMessage(value: unknown): value is ChatMessage {
  const message = value as ChatMessage | null;
  return (
    (message?.role === "user" || message?.role === "assistant") &&
    typeof message.content === "string"
  );
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const messages: unknown = body?.messages;

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    !messages.every(isChatMessage)
  ) {
    return NextResponse.json(
      { error: "Send at least one text message." },
      { status: 400 },
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server" },
      { status: 500 },
    );
  }

  if (!(await claimAiRequest(user.id))) {
    return NextResponse.json(
      { error: noticeText("ai_limit_reached") },
      { status: 429 },
    );
  }

  const gemini = getGeminiClient();

  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: messages.slice(-MAX_MESSAGES).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, MAX_MESSAGE_LENGTH) }],
    })),
    config: {
      systemInstruction: COACH_SYSTEM_PROMPT,
    },
  });

  if (!response.text) {
    return NextResponse.json(
      { error: "The coach declined to respond to that message." },
      { status: 422 },
    );
  }

  return NextResponse.json({ reply: response.text });
}
