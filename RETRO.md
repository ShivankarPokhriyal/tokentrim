# Retrospective

## 1. The hardest bug you hit, and how you found it
Turbopack failed on package.json during npm run build with Unexpected token JSON parse error from @tailwindcss/turbopack. Rewriting the cleanup directly in PowerShell (ReadAllBytes, finding the first { byte 0x7B, rewriting with UTF-8 no-BOM, and deleting .next) immediately fixed compilation. Right after adding opengraph-image.tsx, export const runtime = "edge" conflicted with nextConfig.cacheComponents in Next.js 16. Removing the runtime export fixed the production build.

## 2. A decision you reversed during the week
Initially I considered using an LLM for both parsing plain-English workload descriptions and writing optimization recommendations. I reversed that: the LLM is strictly limited to POST /api/parse-workload with Zod validation, and all pricing math lives in deterministic TypeScript (src/lib/cost-engine.ts), preventing double-counting and enabling unit tests.

## 3. How your intake prompt evolved
An early prompt allowed omitted token estimates or vague strings like "40k chats". Adding explicit JSON schema constraints, task enums, and marking inferred fields ensured malformed responses are caught by Zod and fall back cleanly to the manual form.

## 4. How you used AI coding tools
I used AI coding assistance for scaffolding boilerplate, diagnosing PowerShell/Turbopack error traces, drafting the GitHub Actions workflow, and structuring documentation templates. I verified every fix directly via npm run lint, npm run typecheck, npm test, and npm run build—including catching the edge runtime incompatibility in Next.js 16.

## 5. Self-rating (1-10)
- Discipline (6/10): Most implementation landed in a compressed final sprint rather than spread evenly across 6 days.
- Code quality (8/10): Clean TypeScript types, strict Zod schemas, deterministic engine, and 8 passing unit tests.
- Design sense (7/10): Clear headline savings, clean share card layout, and accessible responsive structure.
- Problem-solving (8/10): Resolved BOM encoding, PowerShell quoting, and Next.js 16 cacheComponents conflicts methodically.
- Product thinking (8/10): Focused on instant value without login, transparent assumptions, and a natural share-link growth loop.
