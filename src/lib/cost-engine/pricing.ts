// src/lib/cost-engine/pricing.ts
// All prices USD per 1M tokens. Source: PRICING_SOURCES.md

export interface ModelPricing {
  provider: string;
  model: string;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M?: number;
  cacheWritePer1M?: number;
  batchInputPer1M?: number;
  batchOutputPer1M?: number;
}

export const PRICING: ModelPricing[] = [
  // OpenAI
  {
    provider: "openai",
    model: "gpt-4o",
    inputPer1M: 2.5,
    outputPer1M: 10.0,
    cacheReadPer1M: 1.25,
    batchInputPer1M: 1.25,
    batchOutputPer1M: 5.0,
  },
  {
    provider: "openai",
    model: "gpt-4o-mini",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.075,
  },

  // Anthropic
  {
    provider: "anthropic",
    model: "claude-sonnet-5.5",
    inputPer1M: 2.0,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 2.5,
  },
  {
    provider: "anthropic",
    model: "claude-haiku-5.5",
    inputPer1M: 0.1,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheWritePer1M: 0.125,
  },

  // Google
  {
    provider: "google",
    model: "gemini-2.5-pro",
    inputPer1M: 1.25,
    outputPer1M: 10.0,
    cacheReadPer1M: 0.125,
  },
  {
    provider: "google",
    model: "gemini-2.5-flash",
    inputPer1M: 0.3,
    outputPer1M: 2.5,
  },

  // Mistral
  {
    provider: "mistral",
    model: "mistral-large-4",
    inputPer1M: 0.7,
    outputPer1M: 2.1,
    cacheReadPer1M: 0.07,
  },
  {
    provider: "mistral",
    model: "mistral-small-4",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
  },

  // DeepSeek
  {
    provider: "deepseek",
    model: "deepseek-flash",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.003,
  },
  {
    provider: "deepseek",
    model: "deepseek-v4-pro",
    inputPer1M: 0.66,
    outputPer1M: 1.98,
    cacheReadPer1M: 0.022,
  },

  // Groq
  {
    provider: "groq",
    model: "llama-3.1-8b-instant",
    inputPer1M: 0.05,
    outputPer1M: 0.08,
  },
  {
    provider: "groq",
    model: "llama-3.3-70b-versatile",
    inputPer1M: 0.59,
    outputPer1M: 0.79,
  },
];
