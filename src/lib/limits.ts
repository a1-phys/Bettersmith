// Keep in step with supabase/migrations/0006_security_hardening.sql.

export const MIN_PASSWORD_LENGTH = 10;

export const MAX_DISPLAY_NAME = 40;
export const MAX_TRAITS = 1000;
export const MAX_GOAL = 500;
export const MAX_HABIT_NAME = 100;
export const MAX_DISH = 200;
export const MAX_REPS = 1000;

// NHS average for women (2,000 kcal) minus its 600 kcal weight-loss reduction.
export const MIN_DAILY_CALORIES = 1400;
export const MAX_DAILY_CALORIES = 6000;

export const AI_REQUESTS_PER_USER_PER_DAY = 30;
export const AI_REQUESTS_PER_APP_PER_DAY = 500;
