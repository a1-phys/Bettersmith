import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** XP is server-awarded only: users have no database permission to change it. */
export async function awardXp(userId: string, delta: number): Promise<void> {
  const { error } = await createAdminClient().rpc("award_xp", {
    p_user_id: userId,
    p_delta: delta,
  });
  if (error) throw error;
}
