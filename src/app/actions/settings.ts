"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { textField } from "@/lib/form";
import { MAX_DISPLAY_NAME, MIN_PASSWORD_LENGTH } from "@/lib/limits";

export async function updateDisplayName(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const displayName = textField(formData, "displayName", MAX_DISPLAY_NAME);
  if (!displayName) return;

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: displayName })
    .eq("id", user.id);

  if (error) {
    redirect(`/settings?error=${error.code}`);
  }

  revalidatePath("/settings");
  revalidatePath("/leaderboard");
  redirect("/settings?message=username_updated");
}

export async function updateEmail(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const email = textField(formData, "email", 254);
  if (!email) return;

  const { error } = await supabase.auth.updateUser({ email });

  if (error) {
    redirect(`/settings?error=${error.code}`);
  }

  redirect("/settings?message=check_new_email");
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const password = String(formData.get("password"));
  if (password.length < MIN_PASSWORD_LENGTH) {
    redirect("/settings?error=weak_password");
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    redirect(`/settings?error=${error.code}`);
  }

  // Sign out every other device, in case the old password was stolen.
  await supabase.auth.signOut({ scope: "others" });

  redirect("/settings?message=password_updated");
}

export async function deleteAccount() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);

  if (error) {
    redirect(`/settings?error=${error.code}`);
  }

  await supabase.auth.signOut();
  redirect("/");
}
