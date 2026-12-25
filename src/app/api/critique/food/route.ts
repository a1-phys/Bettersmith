import { NextResponse } from "next/server";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { claimAiRequest } from "@/lib/ai-quota";
import { awardXp } from "@/lib/award-xp";
import { getGeminiClient, GEMINI_MODEL, SAFETY_RULES } from "@/lib/gemini";
import { MAX_DISH } from "@/lib/limits";
import { noticeText } from "@/lib/notices";
import { readPhoto } from "@/lib/photo-upload";

const XP_PER_SCAN = 5;

const FOOD_SYSTEM_PROMPT =
  "You give quick, practical, general feedback on a photo of a meal. " +
  "Identify the dish, estimate calories and macros as reasonable ranges (you cannot know " +
  "exact portions from a photo — say so implicitly by giving rough figures), and give " +
  "honest, encouraging, actionable feedback grounded in mainstream nutrition science. " +
  "If the user has shared a body/fitness goal, make the tips concretely useful for that " +
  "goal, but never contradict established nutrition science to flatter the goal." +
  SAFETY_RULES;

const FOOD_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    dish: { type: Type.STRING, description: "Best guess at what the dish is" },
    calorieEstimate: {
      type: Type.INTEGER,
      description: "Rough estimated calories for the visible portion",
    },
    proteinGrams: { type: Type.INTEGER, description: "Estimated grams of protein" },
    carbsGrams: { type: Type.INTEGER, description: "Estimated grams of carbohydrates" },
    fatGrams: { type: Type.INTEGER, description: "Estimated grams of fat" },
    verdict: { type: Type.STRING, description: "One-sentence overall take" },
    tips: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    "dish",
    "calorieEstimate",
    "proteinGrams",
    "carbsGrams",
    "fatGrams",
    "verdict",
    "tips",
  ],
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

  const { data: profile } = await supabase
    .from("profiles")
    .select("goal_365, daily_calorie_goal")
    .eq("id", user.id)
    .maybeSingle();

  const goalContext = [
    profile?.goal_365 ? `The user's 365-day goal: ${profile.goal_365}.` : "",
    profile?.daily_calorie_goal
      ? `Their daily calorie goal is ${profile.daily_calorie_goal} kcal.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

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
            text:
              `${goalContext}Analyze this meal: identify the dish, estimate calories and macros, ` +
              "and give 2-4 tips to make it healthier or better balanced relative to the stated goal.",
          },
          { inlineData: { data: photo, mimeType: "image/jpeg" } },
        ],
      },
    ],
    config: {
      systemInstruction: FOOD_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: FOOD_SCHEMA,
    },
  });

  if (!response.text) {
    return NextResponse.json(
      { error: "The scan was declined for that image." },
      { status: 422 },
    );
  }

  let scan: {
    dish: string;
    calorieEstimate: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    verdict: string;
    tips: string[];
  };
  try {
    scan = JSON.parse(response.text);
  } catch {
    return NextResponse.json(
      { error: "Could not parse scan response." },
      { status: 500 },
    );
  }

  await Promise.all([
    awardXp(user.id, XP_PER_SCAN),
    supabase.from("food_logs").insert({
      user_id: user.id,
      dish: scan.dish.slice(0, MAX_DISH),
      calories: scan.calorieEstimate,
      protein_grams: scan.proteinGrams,
      carbs_grams: scan.carbsGrams,
      fat_grams: scan.fatGrams,
    }),
  ]);

  return NextResponse.json({ scan });
}
