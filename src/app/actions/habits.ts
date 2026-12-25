"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { awardXp } from "@/lib/award-xp";
import { textField } from "@/lib/form";
import { todayDateOnly } from "@/lib/habits";
import { MAX_HABIT_NAME } from "@/lib/limits";

export async function createHabit(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const name = textField(formData, "name", MAX_HABIT_NAME);
  if (!name) return;

  await supabase.from("habits").insert({ user_id: user.id, name });
  revalidatePath("/dashboard");
}

const XP_PER_HABIT_LOG = 10;

export async function logHabitToday(habitId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase.from("habit_logs").insert({
    habit_id: habitId,
    user_id: user.id,
    logged_date: todayDateOnly(),
  });

  // 23505 = unique_violation — already logged today, no XP for a repeat.
  if (!error) {
    await awardXp(user.id, XP_PER_HABIT_LOG);
  }
  revalidatePath("/dashboard");
}

export async function deleteHabit(habitId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  await supabase
    .from("habits")
    .delete()
    .eq("id", habitId)
    .eq("user_id", user.id);
  revalidatePath("/dashboard");
}
