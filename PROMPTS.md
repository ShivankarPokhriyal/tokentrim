# Intake Prompt & Schema Documentation

## Where AI Is Used (and Where It Is Not)
- **Used:** Converting plain-English workload descriptions into structured workload lines for user review before calculation.
- **Not Used:** Cost math, model tier recommendations, caching/batching/routing savings, and lead storage are 100% deterministic code.

## System Prompt
We instruct `gpt-4o-mini` with JSON object mode to map user descriptions into `WorkloadLine[]` fields (`provider`, `modelId`, `requestsPerMonth`, `avgInputTokens`, `avgOutputTokens`, `taskType`, `qualityRequirement`, `repeatedPrefixShare`, `batchableShare`, and `inferredFields`).

## What Failed Early & How It Was Fixed
- **Issue:** Early free-form model outputs returned percentage strings like `"60%"` instead of `0.6`, or omitted token counts.
- **Fix:** Enforced strict numeric ranges (`0` to `1` for shares, positive integers for counts) via Zod schema validation (`IntakeResponseSchema`) and fell back cleanly to the manual form when validation fails.