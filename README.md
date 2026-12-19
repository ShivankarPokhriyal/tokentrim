# TokenTrim — LLM API Cost & Token Optimizer (by Meterline)

TokenTrim is a free, no-login LLM API cost audit and optimization web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, and **Zod**.

- **Live App:** https://tokentrim-lovat.vercel.app/
- **Repository:** https://github.com/ShivankarPokhriyal/tokentrim

## Key Features
- **Plain-English AI Workload Intake (`/api/parse-workload`):** Converts natural-language workload descriptions into structured `WorkloadLine[]` objects validated with Zod, protected by per-IP rate limiting and a `$5/day` spend cap, with clean fallback to manual editing.
- **Deterministic Cost & Savings Engine (`src/lib/cost-engine.ts`):** Calculates baseline monthly spend across **18 models** from **6 providers** (`openai`, `anthropic`, `google`, `mistral`, `deepseek`, `groq`) and runs a 5-step savings waterfall:
  1. Capability-filtered model right-sizing (`must_stay_frontier`, `good_enough`, `cheapest_that_works`)
  2. Traffic routing (for frontier workloads where applicable)
  3. Prompt caching savings on the **recommended** model (avoiding double-counting)
  4. Batch API savings (50% on batchable share when supported by the target model)
  5. Meterline 20% committed capacity discount on remaining optimized spend
- **Shareable Public Reports (`/r/[id]` & Dynamic OG Card):** Stores private lead fields separately from anonymized report views and renders a dynamic Open Graph savings image (`opengraph-image.tsx`).

## Local Setup & Verification

```bash
npm install
npm test
npm run build