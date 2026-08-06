import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

const XP_PER_CRITIQUE = 5;

const OUTFIT_SYSTEM_PROMPT =
  "You are a professional fashion stylist giving direct, constructive critique " +
  "of an outfit photo. Be specific about fit, color, proportion, and styling. " +
  "Be encouraging but honest.";

const CRITIQUE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "Overall score from 1 (poor) to 10 (excellent)",
    },
    summary: { type: Type.STRING, description: "One-sentence overall take" },
    strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
    improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: ["score", "summary", "strengths", "improvements"],
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { imageBase64, mediaType } = body as {
    imageBase64?: string;
    mediaType?: "image/jpeg" | "image/png" | "image/gif" | "image/webp";
  };

  if (!imageBase64 || !mediaType) {
    return NextResponse.json(
      { error: "Provide 'imageBase64' and 'mediaType'" },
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
    contents: [
      {
        role: "user",
        parts: [
          {
            text: "Critique this outfit: a score from 1-10, a one-sentence summary, 2-4 strengths, and 2-4 concrete improvements.",
          },
          { inlineData: { data: imageBase64, mimeType: mediaType } },
        ],
      },
    ],
    config: {
      systemInstruction: OUTFIT_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: CRITIQUE_SCHEMA,
    },
  });

  if (!response.text) {
    return NextResponse.json(
      { error: "The critique was declined for that image." },
      { status: 422 },
    );
  }

  let critique: unknown;
  try {
    critique = JSON.parse(response.text);
  } catch {
    return NextResponse.json(
      { error: "Could not parse critique response." },
      { status: 500 },
    );
  }

  await supabase.rpc("increment_xp", { delta: XP_PER_CRITIQUE });

  return NextResponse.json({ critique });
}
