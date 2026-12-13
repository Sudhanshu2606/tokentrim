// src/lib/cost-engine/tiers.ts
import { TaskType, QualityRequirement } from "../../types/workload";

export type QualityTier = "frontier" | "mid" | "small";

// Yahan humne models ko unke quality tier mein baanta hai
export const MODEL_TIERS: Record<string, QualityTier> = {
  "gpt-4o": "frontier",
  "gpt-4o-mini": "mid",

  "claude-sonnet-5.5": "frontier",
  "claude-haiku-5.5": "mid",

  "gemini-2.5-pro": "frontier",
  "gemini-2.5-flash": "mid",

  "mistral-large-4": "frontier",
  "mistral-small-4": "mid",

  "deepseek-v4-pro": "frontier",
  "deepseek-flash": "mid",

  "llama-3.3-70b-versatile": "mid",
  "llama-3.1-8b-instant": "small",
};

// Function: Agar user bole "cheapest that works", toh hum kaunsa model dein?
export function getRequiredTier(requirement: QualityRequirement): QualityTier {
  if (requirement === "must-stay-frontier") return "frontier";
  if (requirement === "good-enough") return "mid";
  return "small"; // cheapest-that-works
}
