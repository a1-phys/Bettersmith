"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { awardXp } from "@/lib/award-xp";
import { MAX_REPS } from "@/lib/limits";

export type Exercise = "pushup" | "situp" | "squat";

const XP_PER_REP: Record<Exercise, number> = {
  pushup: 3,
  situp: 2,
  squat: 1,
};

const VALID_EXERCISES = new Set<Exercise>(["pushup", "situp", "squat"]);

export async function logExercise(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const exercise = formData.get("exercise") as Exercise;
  const reps = Number(formData.get("reps"));
  if (
    !VALID_EXERCISES.has(exercise) ||
    !Number.isInteger(reps) ||
    reps < 1 ||
    reps > MAX_REPS
  ) {
    return;
  }

  const { error } = await supabase
    .from("exercise_logs")
    .insert({ user_id: user.id, exercise, reps });

  if (!error) {
    await awardXp(user.id, reps * XP_PER_REP[exercise]);
  }
  revalidatePath("/dashboard");
  revalidatePath("/leaderboard");
}
