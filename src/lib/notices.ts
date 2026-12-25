import { MIN_PASSWORD_LENGTH } from "@/lib/limits";

/**
 * Pages show notices by code, never by text taken from the URL. Otherwise anyone
 * could send a link that makes the site display their own message.
 * Error codes match Supabase Auth's where one exists.
 */
const NOTICES = new Map([
  ["invalid_credentials", "Wrong email or password."],
  ["email_not_confirmed", "Confirm your email address before logging in."],
  ["signup_disabled", "Sign-ups are closed during the beta."],
  ["email_address_invalid", "That email address isn't valid."],
  ["weak_password", `Use a stronger password, at least ${MIN_PASSWORD_LENGTH} characters.`],
  ["same_password", "Your new password must be different from the old one."],
  ["reauthentication_needed", "Log out and back in, then try again."],
  ["over_email_send_rate_limit", "Too many emails sent. Try again later."],
  ["over_request_rate_limit", "Too many attempts. Try again later."],
  ["link_invalid", "That link is invalid or has expired."],
  ["consent_required", "Confirm your age and accept the terms to sign up."],
  ["ai_limit_reached", "You've hit today's AI limit. Try again tomorrow."],
  ["check_email", "Check your email to confirm your account before logging in."],
  ["check_new_email", "Check your new email address to confirm the change."],
  ["reset_sent", "If an account exists for that email, a reset link is on its way."],
  ["username_updated", "Username updated."],
  ["password_updated", "Password updated."],
]);

export function noticeText(code: string | undefined): string | undefined {
  if (!code) return undefined;
  return NOTICES.get(code) ?? "Something went wrong. Please try again.";
}
