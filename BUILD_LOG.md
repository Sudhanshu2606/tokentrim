# Build Log

## Day 1 - 2026-12-12

Hours worked: 4
Shipped today: Next.js scaffold, core workload types, pricing data for 6 providers, base cost engine, and first passing test.
Learned: Pricing pages differ across providers; DeepSeek has peak/off-peak, Anthropic has cache write multipliers.
Stuck on:Routing split assumption — will decide on Day 2.
Tomorrow: Complete cost engine math (caching, batch, downgrade), write 5+ tests, and start UI.

## Day 2 - 2026-12-13

Hours worked: 4
Shipped today: Completed cost engine logic (downgrade, caching, batch), wrote 5 passing tests to prove no double counting, built the initial UI form.
Learned: Caching and batch pricing math is tricky; need to apply levers in order to avoid fake savings.
Stuck on: Connecting the UI form to the cost engine so the numbers update live.
Tomorrow: Add AI intake (plain English to structured JSON) and results page.

## Day 3 - 2026-12-14

Hours worked: 4
Shipped today: Built the results page UI with a cost breakdown bar chart (Recharts) and integrated Supabase for lead capture.
Learned: Recharts needs a fixed-height container to render; Supabase insert calls fail silently if RLS is misconfigured.
Stuck on: Getting the Supabase API key format right (legacy anon key vs new publishable key).
Tomorrow: Fix the Supabase key issue and test the full lead capture form.

## Day 4 - 2026-12-15

Hours worked: 3
Shipped today: Fixed Supabase API key issue, disabled RLS for the leads table, and verified that the email capture form successfully saves leads to the database.
Learned: Supabase's new publishable keys don't always work with older @supabase/supabase-js clients; legacy anon key was needed.
Stuck on: Shareable report URLs and dynamic OG images.
Tomorrow: Build the public report page (/report/[id]) with dynamic OG image generation, and add transactional emails via Resend.
