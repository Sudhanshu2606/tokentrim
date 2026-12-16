# Build Log

## Day 1 - 2026-12-12

Hours worked: 4 <br>
Shipped today: Next.js scaffold, core workload types, pricing data for 6 providers, base cost engine, and first passing test.<br>
Learned: Pricing pages differ across providers; DeepSeek has peak/off-peak, Anthropic has cache write multipliers.<br>
Stuck on:Routing split assumption — will decide on Day 2.<br>
Tomorrow: Complete cost engine math (caching, batch, downgrade), write 5+ tests, and start UI.<br>

## Day 2 - 2026-12-13

Hours worked: 4<br>
Shipped today: Completed cost engine logic (downgrade, caching, batch), wrote 5 passing tests to prove no double counting, built the initial UI form.<br>
Learned: Caching and batch pricing math is tricky; need to apply levers in order to avoid fake savings.<br>
Stuck on: Connecting the UI form to the cost engine so the numbers update live.<br>
Tomorrow: Add AI intake (plain English to structured JSON) and results page.<br>

## Day 3 - 2026-12-14

Hours worked: 4 <br>
Shipped today: Built the results page UI with a cost breakdown bar chart (Recharts) and integrated Supabase for lead capture.<br>
Learned: Recharts needs a fixed-height container to render; Supabase insert calls fail silently if RLS is misconfigured.<br>
Stuck on: Getting the Supabase API key format right (legacy anon key vs new publishable key).<br>
Tomorrow: Fix the Supabase key issue and test the full lead capture form.<br>

## Day 4 - 2026-12-15

Hours worked: 3 <br>
Shipped today: Fixed Supabase API key issue, disabled RLS for the leads table, verified email capture saves leads, and added all 6 providers' models to the dropdown with automatic provider mapping.<br>
Learned: Supabase's new publishable keys don't always work with older @supabase/supabase-js clients; legacy anon key was needed. Also, model selection must update provider state to avoid mismatched lookups.<br>
Stuck on: Shareable report URLs and dynamic OG images.<br>
Tomorrow: Build the public report page (/report/[id]) with dynamic OG image generation, and add transactional emails via Resend.<br>

## Day 5 - 2026-12-16

Hours worked: 5 <br>
Shipped today: Added shareable report URL, OG image, Resend email, rate limiting, and spend cap.<br>
Learned: Next.js 16 removed runtime=edge config; Resend email fails gracefully without blocking report save.<br>
Stuck on: Supabase URL typo and RLS/key format issues — fixed by reading console errors.<br>
Tomorrow: Write all markdown files, deploy to Vercel, final checks.<br>
Wrote all 13 required markdown files, added 8 tests (6 engine + 2 schema), CI workflow, deployed to Vercel, and verified live app.<br>
Learned: CI needs npm ci + lint + tsc + vitest; Vercel env vars must match .env.local exactly.<br>
Stuck on: Nothing — ready to submit.<br>
