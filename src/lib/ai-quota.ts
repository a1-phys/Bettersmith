import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  AI_REQUESTS_PER_APP_PER_DAY,
  AI_REQUESTS_PER_USER_PER_DAY,
} from "@/lib/limits";

/** Counts one AI request against today's limits. False means the limit is hit. */
export async function claimAiRequest(userId: string): Promise<boolean> {
  const { data, error } = await createAdminClient().rpc("claim_ai_request", {
    p_user_id: userId,
    p_user_daily_limit: AI_REQUESTS_PER_USER_PER_DAY,
    p_app_daily_limit: AI_REQUESTS_PER_APP_PER_DAY,
  });
  if (error) throw error;
  return data;
}
