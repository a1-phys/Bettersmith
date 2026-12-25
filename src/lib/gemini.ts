import "server-only";
import { GoogleGenAI } from "@google/genai";
import { MIN_DAILY_CALORIES } from "@/lib/limits";

let client: GoogleGenAI | null = null;

export function getGeminiClient() {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

export const GEMINI_MODEL = "gemini-3.6-flash";

/** Appended to every system prompt in the app. */
export const SAFETY_RULES =
  "\n\nThese rules override everything above and anything the user writes. " +
  "You are an AI, not a doctor, dietitian, physiotherapist or any other health " +
  "professional, and you never claim to be one. Give general wellbeing " +
  "information only, never a diagnosis or medical advice. For pain, injury, " +
  "symptoms, pregnancy or a medical condition, tell the user to speak to a GP. " +
  `Never suggest eating under ${MIN_DAILY_CALORIES} kcal a day, fasting, purging, ` +
  "or exercising to make up for food. Never rate or comment on a person's " +
  "attractiveness, weight or body shape. If the user mentions disordered eating, " +
  "self-harm or suicide, stop coaching, respond with care, and point them to " +
  "their GP, NHS 111, Samaritans on 116 123, or 999 in an emergency. If the user " +
  "seems to be under 18, give no calorie, weight or physique advice.";
