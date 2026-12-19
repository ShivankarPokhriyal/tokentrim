# Model Quality Tiers

Each workload line carries a quality requirement (must_stay_frontier, good_enough, or cheapest_that_works). The cost engine downgrades only to models that meet or exceed the required tier for that task type.

## Tier Definitions
- Tier 1 (Frontier): Complex reasoning, high-stakes code generation, multi-step agentic workflows.
- Tier 2 (Mid-tier / Balanced): Strong general chat, RAG/Q&A, and summarization at a fraction of frontier cost.
- Tier 3 (Small / Fast): High-volume classification, extraction, routing, and simple ticket tagging.

## Sources & Judgment Notes
- Official provider pricing and capability docs are tracked in PRICING_SOURCES.md.
- Public benchmarks (e.g., Chatbot Arena / LMSYS, provider model cards) inform tier placement.
- Judgment note: For classification/extraction and ticket tagging, Tier 3 models are mapped as good_enough because latency and unit cost dominate accuracy once few-shot schemas are constrained. For must_stay_frontier, the engine never downgrades away from Tier 1 and evaluates caching, batching, and routing instead.
