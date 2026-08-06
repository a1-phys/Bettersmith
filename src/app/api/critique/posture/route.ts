import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { getGeminiClient, GEMINI_MODEL } from "@/lib/gemini";

const XP_PER_CRITIQUE = 5;

const POSTURE_SYSTEM_PROMPT =
  "You are a physical therapist assessing posture from a single photo " +
  "(front-on or side-on standing shot). Look for forward head posture, " +
  "rounded/uneven shoulders, pelvic tilt, spinal curvature, and knee " +
  "alignment. Be specific and encouraging, and note you're working from a " +
  "single 2D photo so the assessment is a starting point, not a diagnosis.";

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
            text: "Assess this person's posture: a score from 1-10, a one-sentence summary, 2-4 specific issues, and 2-4 concrete fixes (stretches, exercises, or cues).",
          },
          { inlineData: { data: imageBase64, mimeType: mediaType } },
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

  await supabase.rpc("increment_xp", { delta: XP_PER_CRITIQUE });

  return NextResponse.json({ critique });
}
