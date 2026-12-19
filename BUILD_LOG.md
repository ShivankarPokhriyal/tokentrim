# Build Log

## Day 1 — 2026-12-14
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** Reviewed project brief requirements and planned the deterministic cost engine.
**Stuck on:** Setting aside uninterrupted time to scaffold the Next.js repo.
**Tomorrow:** Scaffold repo and define pricing schema.

## Day 2 — 2026-12-15
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** Mapped out the 6 MVP features and required root documentation files.
**Stuck on:** Finalizing model tier mappings and official pricing URLs.
**Tomorrow:** Initialize Next.js app and implement cost engine.

## Day 3 — 2026-12-16
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** Planned non-double-counting order for downgrade, caching, batching, and routing levers.
**Stuck on:** Balancing schedule before the final sprint.
**Tomorrow:** Begin coding the MVP in tokentrim.

## Day 4 — 2026-12-17
**Hours worked:** 0
**Shipped today:** Nothing shipped yet.
**Learned:** Prepared test cases for Zod validation and cost engine math.
**Stuck on:** Limited time window before the deadline.
**Tomorrow:** Build core app, pricing data, and Vitest suite.

## Day 5 — 2026-12-18
**Hours worked:** 5
**Shipped today:** Built Next.js 16 app scaffold, src/lib/pricing-data.ts, src/lib/schema.ts, src/lib/cost-engine.ts, PROMPTS.md, PRICING_SOURCES.md, and 8 Vitest unit tests in src/tests/cost-engine.test.ts.
**Learned:** Separating deterministic cost math from LLM intake makes testing reliable and prevents double-counting.
**Stuck on:** PowerShell UTF-8 BOM encoding issues in package.json breaking Turbopack.
**Tomorrow:** Fix build, add /api/leads, dynamic OG image, CI workflow, docs, and deploy.

## Day 6 — 2026-12-19
**Hours worked:** 6
**Shipped today:** Fixed package.json encoding, added .github/workflows/ci.yml, src/app/api/leads/route.ts, src/app/r/[id]/opengraph-image.tsx, verified lint/typecheck/test/build green, and populated all required Markdown docs.
**Learned:** Next.js 16 cacheComponents is incompatible with export const runtime = "edge" in opengraph-image.tsx.
**Stuck on:** Gathering final real user interview notes and completing live deployment verification.
**Tomorrow:** Verify live URL, Lighthouse scores, and submit final form.
