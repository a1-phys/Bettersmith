"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const XP_PER_PUSHUP = 1;

export async function logPushups(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const reps = Number(formData.get("reps"));
  if (!Number.isFinite(reps) || reps <= 0) return;

  const { error } = await supabase
    .from("pushup_logs")
    .insert({ user_id: user.id, reps });

  if (!error) {
    await supabase.rpc("increment_xp", { delta: reps * XP_PER_PUSHUP });
  }
  revalidatePath("/dashboard");
  revalidatePath("/leaderboard");
}
