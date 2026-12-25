import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { claimAiRequest } from "@/lib/ai-quota";
import { awardXp } from "@/lib/award-xp";
import { getGeminiClient, GEMINI_MODEL, SAFETY_RULES } from "@/lib/gemini";
import { noticeText } from "@/lib/notices";
import { readPhoto } from "@/lib/photo-upload";

const XP_PER_CRITIQUE = 5;

const POSTURE_SYSTEM_PROMPT =
  "You give general posture feedback from a single photo " +
  "(front-on or side-on standing shot). Look for forward head posture, " +
  "rounded/uneven shoulders, pelvic tilt, spinal curvature, and knee " +
  "alignment. Be specific and encouraging, and note you're working from a " +
  "single 2D photo so this is general feedback, not a diagnosis." +
  SAFETY_RULES;

const CRITIQUE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "Overall posture score from 1 (poor) to 10 (excellent)",
    },
    summary: { type: Type.STRING, description: "One-sentence overall take" },
    issues: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-4 specific posture issues observed",
    },
    fixes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-4 concrete stretches/exercises/cues to correct them",
    },
  },
  required: ["score", "summary", "issues", "fixes"],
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
            text: "Assess this person's posture: a score from 1-10, a one-sentence summary, 2-4 specific issues, and 2-4 concrete fixes (stretches, exercises, or cues).",
          },
          { inlineData: { data: photo, mimeType: "image/jpeg" } },
        ],
      },
    ],
    config: {
      systemInstruction: POSTURE_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: CRITIQUE_SCHEMA,
    },
  });

  if (!response.text) {
    return NextResponse.json(
      { error: "The assessment was declined for that image." },
      { status: 422 },
    );
  }

  let critique: unknown;
  try {
    critique = JSON.parse(response.text);
  } catch {
    return NextResponse.json(
      { error: "Could not parse assessment response." },
      { status: 500 },
    );
  }

  await awardXp(user.id, XP_PER_CRITIQUE);

  return NextResponse.json({ critique });
}
