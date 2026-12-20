import { GoogleGenAI } from "@google/genai";

export function isAIConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

let cached: GoogleGenAI | null = null;

export function getGemini(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!cached) {
    cached = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
  }
  return cached;
}

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-helium";
