"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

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
  if (!VALID_EXERCISES.has(exercise) || !Number.isFinite(reps) || reps <= 0) {
    return;
  }

  const { error } = await supabase
    .from("exercise_logs")
    .insert({ user_id: user.id, exercise, reps });

  if (!error) {
    await supabase.rpc("increment_xp", { delta: reps * XP_PER_REP[exercise] });
  }
  revalidatePath("/dashboard");
  revalidatePath("/leaderboard");
}
