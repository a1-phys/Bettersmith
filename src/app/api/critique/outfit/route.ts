import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { claimAiRequest } from "@/lib/ai-quota";
import { awardXp } from "@/lib/award-xp";
import { getGeminiClient, GEMINI_MODEL, SAFETY_RULES } from "@/lib/gemini";
import { noticeText } from "@/lib/notices";
import { readPhoto } from "@/lib/photo-upload";

const XP_PER_CRITIQUE = 5;

const OUTFIT_SYSTEM_PROMPT =
  "You are a fashion stylist giving direct, constructive critique " +
  "of an outfit photo. Be specific about fit, color, proportion, and styling. " +
  "Be encouraging but honest. Judge the clothes, never the person wearing them." +
  SAFETY_RULES;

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

  const photo = await readPhoto(request);
  if (!photo) {
    return NextResponse.json(
      { error: "That photo couldn't be read. Try a different one." },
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
    contents: [
      {
        role: "user",
        parts: [
          {
            text: "Critique this outfit: a score from 1-10, a one-sentence summary, 2-4 strengths, and 2-4 concrete improvements.",
          },
          { inlineData: { data: photo, mimeType: "image/jpeg" } },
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

  await awardXp(user.id, XP_PER_CRITIQUE);

  return NextResponse.json({ critique });
}
