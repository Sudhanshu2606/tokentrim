// src/types/workload.ts

export type Provider =
  "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";
export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code-generation"
  | "rag-qa"
  | "agentic";
export type QualityRequirement =
  "must-stay-frontier" | "good-enough" | "cheapest-that-works";

export interface WorkloadLine {
  id: string;
  provider: Provider;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number; // 0-1
  batchableShare: number; // 0-1
}

export interface Workload {
  lines: WorkloadLine[];
}
