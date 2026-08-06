"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { todayDateOnly } from "@/lib/habits";

export async function createHabit(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const name = (formData.get("name") as string)?.trim();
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
    await supabase.rpc("increment_xp", { delta: XP_PER_HABIT_LOG });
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
