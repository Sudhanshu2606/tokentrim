# Architecture

## System Diagram

mermaid
graph TD
A[User Browser] -->|Plain English text| B[/api/intake/]
A -->|Manual form data| C[Cost Engine (deterministic)]
B -->|Groq LLM call| D[Groq API]
D -->|JSON| B
B -->|Zod validated| C
C -->|Current cost + savings| E[Results UI]
E -->|Save report + email| F[/api/report/]
F -->|Insert| G[Supabase: leads + reports]
F -->|Send email| H[Resend]
E -->|Redirect| I[/report/[id]/]
I -->|Read| G
I -->|OG Image| J[Dynamic OG Image]

- Data Flow: Plain-English Input → Final Report
  Step 1 — User Input
  Path A (AI): User types a description like "We run a support bot on GPT-4o, 40k chats a month, long system prompt" → POST /api/intake with { text }.

Path B (Manual): User fills the form directly. This path never touches the LLM.

Step 2 — Intake API (/api/intake)
Rate limit check: per-IP, 5 requests/hour (in-memory Map).

Input validation: text required, max 1000 chars.

Daily spend cap: if dailySpend >= $5, return 429 with a clear message. UI shows fallback.

LLM call: Groq openai/gpt-oss-20b, JSON mode, system prompt asks for lines[] with model, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType.

Schema validation: IntakeResponseSchema (Zod) parses the JSON. If invalid → 500, UI shows "AI could not understand that. Please fill the form manually below."

Return: validated JSON to the client, which pre-fills the form. User can edit before calculating.

Step 3 — Deterministic Cost Engine
pricing.ts: all model prices (per 1M tokens, input/output, cache read/write, batch) from official pages, dated in PRICING_SOURCES.md.

tiers.ts: quality tiers per model (frontier / mid / small) and getRequiredTier(qualityRequirement).

engine.ts:

calculateCurrentCost(line) → (inputTokens/1M × inputPrice) + (outputTokens/1M × outputPrice).

findBestDowngrade(line) → cheapest model meeting the user's tier requirement, same provider.

calculateOptimizedCost(line, newModel) → applies levers in order:

Downgrade (base cost on new model)
Caching on the new model only (repeated prefix share × cache read price)
Batch on the batchable share (24h wait)
Routing (assumed split: 30% easy requests to small model)
Committed capacity (Meterline 20% off list — applied last)
Returns totalCost and leverSavings breakdown.

No double counting: caching is computed on the downgraded model, never on the replaced one. A Vitest test asserts currentCost - totalCost === sum(levers).

Step 4 — Results UI (page.tsx)
Shows Current Cost, Recommended Switch, Potential Annual Savings (monthly × 12), and a Recharts BarChart (Current vs Optimized vs Savings).

If savings < $50/month → honest message (no invented savings).

If savings > $1,000/month → Meterline CTA shown.

Step 5 — Lead Capture + Report Save (/api/report)
leads insert: email, company, role, monthly_savings.

reports insert: model, provider, requests_per_month, avg_input_tokens, avg_output_tokens, current_cost, optimized_cost, monthly_savings, recommended_model.

Resend email: sends the report link to the user. Email failure is caught and logged; report is still saved (graceful).

Response returns { id } → client redirects to /report/[id].

Step 6 — Public Report Page (/report/[id])
Server component fetches reports by id.

PII stripped: email/company/role are never stored in reports, so the public page shows only model, volumes, costs, savings.

Metadata: title + description for link previews.

opengraph-image.tsx: dynamic 1200×630 image with the annual savings figure ($${savings}/year), used for Twitter/X cards.

- Bounding LLM Cost & Latency
  Per-IP rate limit: 5 requests/hour (in-memory Map; Redis at scale).

Max input: 1000 characters.

Hard daily spend cap: $5/day (tracked in-memory, resets daily). When hit → 429, UI falls back to manual form.

Small model + JSON mode: openai/gpt-oss-20b, no streaming, no long context.

Timeouts/fallback: any LLM failure → manual form remains 100% functional.

- What Changes at 10,000 Reports/Day
  Rate limiting + spend cap → Redis/Upstash (per-IP + global, atomic counters).

Supabase → connection pooling (PgBouncer) or read replica; batch inserts for reports.

Pricing/tiers → cached at the edge (ISR/edge config) since they change rarely.

OG images → cache by report ID at CDN or pre-generate on report create.

Emails → queue (Resend batch / background job) so report creation never blocks on email.

Abuse → add Cloudflare Turnstile on the lead form; monitor per-IP report creation.
