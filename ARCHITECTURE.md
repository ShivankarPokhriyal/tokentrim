# Architecture — TokenTrim (Meterline LLM Cost Optimizer)

## System Diagram

    [Visitor Browser (Next.js 16 + React + TS)]
       |
       +--> Form state persisted in localStorage
       |
       +--> POST /api/parse-workload  (max input length + IP rate limit + Zod schema)
       |         |
       |         +--> LLM Provider (server-side only, hard $5/day spend cap)
       |         +--> Fallback to manual form on timeout / invalid JSON / cap hit
       |
       +--> Deterministic Cost Engine (src/lib/cost-engine.ts)
       |         |
       |         +--> Baseline -> Downgrade -> Caching -> Batch -> Routing -> 20% Meterline Commit
       |
       +--> POST /api/leads  (IP rate limit + max payload + Zod validation)
       |         |
       |         +--> Server-side persistence + Transactional email with /r/[id] link
       |
       +--> GET /r/[id]  (public anonymized summary; email & company stripped)
                 |
                 +--> GET /r/[id]/opengraph-image (dynamic PNG card via next/og)

## Data Flow (Plain-English Input to Report)
1. Visitor enters a plain-English description of their LLM workloads.
2. POST /api/parse-workload calls an LLM with structured JSON output; the server validates it with Zod (src/lib/schema.ts).
3. The UI displays extracted fields for review and editing before calculating any cost. On failure, timeout, or invalid JSON, it falls back to the manual form.
4. src/lib/cost-engine.ts runs deterministic math in a strict, non-double-counting order: Baseline -> Downgrade -> Caching (on new model only) -> Batch -> Routing -> 20% Meterline commit discount.
5. Results render with headline metrics, per-line breakdown, top 3 model options, and a lever contribution chart.
6. Saving the report calls POST /api/leads and returns a public share URL /r/[id] with an anonymized Open Graph image.

## Stack Justification
- Next.js 16 (App Router) + TypeScript: Single repo for UI, API routes, dynamic share pages (/r/[id]), and OG image generation.
- Tailwind CSS: Fast, accessible, responsive layout with small bundle size.
- Zod: Runtime schema validation for LLM intake output and lead payloads.
- Vitest: Fast unit testing for the deterministic cost engine.

## Bounding LLM Cost & Latency
- Only plain-English intake calls an LLM; all pricing math is deterministic code.
- Per-IP rate limiting, strict request body size cap, and a hard $5/day spend cap on the LLM API key.
- Graceful fallback to the manual form if the cap, rate limit, or timeout is hit.

## Scaling to 10,000 Reports/Day
- Move in-memory rate-limit buckets to Redis/Upstash across serverless instances.
- Persist reports and leads in Postgres/Supabase with indexed id lookups.
- Cache /r/[id] responses and OG images at the CDN edge.
- Queue transactional emails asynchronously to keep /api/leads latency low.
