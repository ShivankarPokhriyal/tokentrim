# Tests

## Automated Test Suite
- Framework: Vitest (v2.1.9)
- Command: npm test (runs vitest run)
- File: src/tests/cost-engine.test.ts (8/8 passing)

### Covered Cases
1. calculates exact baseline monthly spend for GPT-4o
2. downgrades frontier model to cheaper capable model when quality is good_enough
3. prevents double-counting: caching applies to NEW model, not old frontier model
4. respects must_stay_frontier constraint and applies routing instead of downgrade
5. skips batch discount when target model does not support batch API
6. applies Meterline 20% committed capacity discount on top of optimized spend
7. validates well-formed LLM intake JSON via Zod schema
8. rejects malformed LLM intake JSON (negative tokens or invalid task)

## CI Checks
.github/workflows/ci.yml runs on every push and pull request to main:
- npm run lint
- npm run typecheck
- npm test
