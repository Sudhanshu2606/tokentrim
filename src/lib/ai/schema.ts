import { z } from "zod";

// Yeh schema batata hai ki AI ko kaisa JSON return karna hai
export const WorkloadLineSchema = z.object({
  model: z.string(),
  requestsPerMonth: z.number().positive(),
  avgInputTokens: z.number().positive(),
  avgOutputTokens: z.number().positive(),
  taskType: z.enum([
    "chat",
    "classification",
    "summarization",
    "code-generation",
    "rag-qa",
    "agentic",
  ]),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(WorkloadLineSchema),
});
