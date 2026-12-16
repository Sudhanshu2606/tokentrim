# Prompts — TokenTrim

## System Prompt (used in /api/intake)
You are a JSON extractor. Extract LLM workload info into a JSON object with key 'lines'. Each line has: model (string), requestsPerMonth (number), avgInputTokens (number), avgOutputTokens (number), taskType (chat, classification, summarization, code-generation, rag-qa, agentic). Return ONLY valid JSON, no markdown.

## Output Schema (Zod, src/lib/ai/schema.ts)
WorkloadLineSchema = z.object({ model: z.string(), requestsPerMonth: z.number().positive(), avgInputTokens: z.number().positive(), avgOutputTokens: z.number().positive(), taskType: z.enum([...]) })
IntakeResponseSchema = z.object({ lines: z.array(WorkloadLineSchema) })

## Why Written This Way
- Explicit JSON-only instruction avoids markdown fences or prose that break JSON.parse.
- Fixed enum for taskType keeps recommendations deterministic.
- Positive numbers avoid zero/negative token counts.
- lines[] array supports multi-line workloads.

## What Didnt Work
- An earlier prompt let the model return names as typed (GPT-4o), which broke lowercase lookups in pricing.ts. Fixed by instructing lowercase and normalizing in the UI.
- Without response_format json_object, the model wrapped JSON in markdown. Fixed by JSON mode + Zod validation.
