import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

const COACH_SYSTEM_PROMPT =
  "You are the AI coach inside Vantage AI, a habit-tracking and self-improvement app. " +
  "Give supportive, specific, actionable coaching. Keep replies concise — a few sentences " +
  "unless the user asks for depth. Never invent data about the user's habits or history " +
  "that hasn't been shared with you in this conversation.";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const messages: ChatMessage[] = Array.isArray(body.messages)
    ? body.messages
    : typeof body.message === "string"
      ? [{ role: "user", content: body.message }]
      : [];

  if (messages.length === 0) {
    return NextResponse.json(
      { error: "Provide 'message' (string) or 'messages' (array)" },
      { status: 400 },
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server" },
      { status: 500 },
    );
  }

  const gemini = getGeminiClient();

  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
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
