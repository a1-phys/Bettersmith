"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Type } from "@google/genai";
import { createClient } from "@/lib/supabase/server";
import { claimAiRequest } from "@/lib/ai-quota";
import { textField } from "@/lib/form";
import { getGeminiClient, GEMINI_MODEL, SAFETY_RULES } from "@/lib/gemini";
import {
  MAX_DAILY_CALORIES,
  MAX_GOAL,
  MAX_HABIT_NAME,
  MAX_TRAITS,
  MIN_DAILY_CALORIES,
} from "@/lib/limits";

const EXPERIENCE_LEVELS = ["beginner", "intermediate", "advanced"];

const PLAN_SYSTEM_PROMPT =
  "You are an encouraging fitness and habit coach. Given a person's experience " +
  "level, self-described traits, and their goal for the next 365 days, produce " +
  "a personalized plan. Suggested habits should be small, concrete, and directly " +
  "address the traits they described (e.g. if they say they're introverted, " +
  "suggest a small social habit; if inconsistent, suggest something very short " +
  "and easy to repeat daily). The starter routine should be genuinely easy for " +
  "their experience level — a beginner's starter routine should take under 5 " +
  "minutes. The weekly plan should be realistic and scale with experience level." +
  SAFETY_RULES;

const PLAN_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    motivation: {
      type: Type.STRING,
      description: "One encouraging paragraph tied to their stated goal",
    },
    dailyCalorieGoal: {
      type: Type.INTEGER,
      description:
        "A reasonable daily calorie target for this person given their experience " +
        "level and 365-day goal (e.g. a deficit for fat loss, a surplus for muscle gain)",
    },
    suggestedHabits: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Short habit name" },
          reason: { type: Type.STRING, description: "Why this fits them" },
        },
        required: ["name", "reason"],
      },
    },
    starterRoutine: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        exercises: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              reps: { type: Type.STRING },
            },
            required: ["name", "reps"],
          },
        },
      },
      required: ["title", "exercises"],
    },
    weeklyPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.STRING },
          focus: { type: Type.STRING },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                sets: { type: Type.STRING },
                reps: { type: Type.STRING },
              },
              required: ["name", "sets", "reps"],
            },
          },
        },
        required: ["day", "focus", "exercises"],
      },
    },
  },
  required: [
    "motivation",
    "dailyCalorieGoal",
    "suggestedHabits",
    "starterRoutine",
    "weeklyPlan",
  ],
};

export async function completeOnboarding(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const experienceLevel = textField(formData, "experienceLevel", 20);
  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) return;
  const traits = textField(formData, "traits", MAX_TRAITS);
  const goal365 = textField(formData, "goal365", MAX_GOAL);

  await supabase
    .from("profiles")
    .update({
      experience_level: experienceLevel,
      traits,
      goal_365: goal365,
      onboarded: true,
    })
    .eq("id", user.id);

  await generatePlanForCurrentUser();
  redirect("/workout");
}

export async function skipOnboarding() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase.from("profiles").update({ onboarded: true }).eq("id", user.id);
  redirect("/dashboard");
}

export async function regeneratePlan() {
  await generatePlanForCurrentUser();
  revalidatePath("/workout");
}

async function generatePlanForCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  if (!process.env.GEMINI_API_KEY) return;
  if (!(await claimAiRequest(user.id))) {
    redirect("/workout?error=ai_limit_reached");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("experience_level, traits, goal_365, daily_calorie_goal")
    .eq("id", user.id)
    .maybeSingle();

  const gemini = getGeminiClient();
  const response = await gemini.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        role: "user",
        parts: [
          {
            text:
              `Experience level: ${profile?.experience_level ?? "beginner"}\n` +
              `Self-described traits: ${profile?.traits ?? "not specified"}\n` +
              `365-day goal: ${profile?.goal_365 ?? "general fitness and consistency"}`,
          },
        ],
      },
    ],
    config: {
      systemInstruction: PLAN_SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: PLAN_SCHEMA,
    },
  });

  if (!response.text) return;

  let plan: { dailyCalorieGoal?: number };
  try {
    plan = JSON.parse(response.text);
  } catch {
    return;
  }

  await supabase.from("workout_plans").insert({ user_id: user.id, plan });

  // Only set the calorie goal from the AI plan the first time — later manual
  // edits in settings shouldn't get silently clobbered by a "Regenerate".
  if (profile?.daily_calorie_goal == null && plan.dailyCalorieGoal) {
    await supabase
      .from("profiles")
      .update({
        daily_calorie_goal: Math.min(
          Math.max(Math.round(plan.dailyCalorieGoal), MIN_DAILY_CALORIES),
          MAX_DAILY_CALORIES,
        ),
      })
      .eq("id", user.id);
  }
}

export type NutritionGoalResult = { feedback?: string; error?: string };

export async function updateNutritionGoal(
  _previous: NutritionGoalResult,
  formData: FormData,
): Promise<NutritionGoalResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Log in again to save this." };

  const goal365 = textField(formData, "goal365", MAX_GOAL);
  const calorieText = textField(formData, "dailyCalorieGoal", 10);
  const dailyCalorieGoal = calorieText === "" ? null : Number(calorieText);
  if (
    dailyCalorieGoal !== null &&
    !(
      Number.isInteger(dailyCalorieGoal) &&
      dailyCalorieGoal >= MIN_DAILY_CALORIES &&
      dailyCalorieGoal <= MAX_DAILY_CALORIES
    )
  ) {
    return {
      error:
        `Enter a daily goal between ${MIN_DAILY_CALORIES} and ${MAX_DAILY_CALORIES} kcal. ` +
        "If you think you need less, speak to a GP or dietitian first.",
    };
  }

  const { data: previous } = await supabase
    .from("profiles")
    .select("goal_365, daily_calorie_goal")
    .eq("id", user.id)
    .maybeSingle();

  await supabase
    .from("profiles")
    .update({
      goal_365: goal365,
      daily_calorie_goal: dailyCalorieGoal,
    })
    .eq("id", user.id);

  let feedback = "Goal updated.";
  if (process.env.GEMINI_API_KEY && (await claimAiRequest(user.id))) {
    const gemini = getGeminiClient();
    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                `Previous 365-day goal: ${previous?.goal_365 ?? "none"}\n` +
                `Previous daily calorie goal: ${previous?.daily_calorie_goal ?? "none"}\n` +
                `New 365-day goal: ${goal365 || "none"}\n` +
                `New daily calorie goal: ${dailyCalorieGoal ?? "none"}\n\n` +
                "In 2-3 sentences, tell the person what this change means practically " +
                "and what they should adjust (workout focus, macros, etc.) — grounded " +
                "in mainstream nutrition/fitness science.",
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          "You are a concise, encouraging fitness and nutrition coach reacting to a goal change." +
          SAFETY_RULES,
      },
    });
    feedback = response.text ?? feedback;
  }

  revalidatePath("/settings");
  revalidatePath("/nutrition");
  return { feedback };
}

export async function addSuggestedHabit(name: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("habits")
    .insert({ user_id: user.id, name: name.slice(0, MAX_HABIT_NAME) });
  revalidatePath("/workout");
  revalidatePath("/dashboard");
}
