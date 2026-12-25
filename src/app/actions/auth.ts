"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CONSENT_VERSION } from "@/lib/consent";
import { textField } from "@/lib/form";
import { MIN_PASSWORD_LENGTH } from "@/lib/limits";

const MAX_EMAIL = 254;

export async function login(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: textField(formData, "email", MAX_EMAIL),
    password: String(formData.get("password")),
  });

  if (error) {
    redirect(`/login?error=${error.code}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  if (
    formData.get("isAdult") !== "on" ||
    formData.get("acceptsTerms") !== "on" ||
    formData.get("consentsToHealthData") !== "on"
  ) {
    redirect("/signup?error=consent_required");
  }

  const password = String(formData.get("password"));
  if (password.length < MIN_PASSWORD_LENGTH) {
    redirect("/signup?error=weak_password");
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const { error } = await supabase.auth.signUp({
    email: textField(formData, "email", MAX_EMAIL),
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
      // Copied into profiles by handle_new_user() as the consent record.
      data: { consent_version: CONSENT_VERSION },
    },
  });

  if (error) {
    redirect(`/signup?error=${error.code}`);
  }

  revalidatePath("/", "layout");
  redirect("/signup?message=check_email");
}

export async function requestPasswordReset(formData: FormData) {
  const supabase = await createClient();

  const email = textField(formData, "email", MAX_EMAIL);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (email) {
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${siteUrl}/auth/confirm`,
    });
  }

  redirect("/forgot-password?message=reset_sent");
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?error=link_invalid");
  }

  const password = String(formData.get("password"));
  if (password.length < MIN_PASSWORD_LENGTH) {
    redirect("/reset-password?error=weak_password");
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    redirect(`/reset-password?error=${error.code}`);
  }

  // Sign out every other device, in case the old password was stolen.
  await supabase.auth.signOut({ scope: "others" });

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
