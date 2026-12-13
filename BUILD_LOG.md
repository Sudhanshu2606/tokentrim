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
