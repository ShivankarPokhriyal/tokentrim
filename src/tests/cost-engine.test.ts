import { describe, it, expect } from 'vitest';
import { optimizeWorkloadLine, calcRawMonthlyCost } from '../lib/cost-engine';
import { MODELS } from '../lib/pricing-data';
import { IntakeResponseSchema } from '../lib/schema';

describe('Cost Engine & Schema Validation', () => {
  it('1. calculates exact baseline monthly spend for GPT-4o', () => {
    const gpt4o = MODELS.find((m) => m.id === 'gpt-4o')!;
    const cost = calcRawMonthlyCost(gpt4o, 1_000_000, 1000, 500);
    expect(cost).toBeCloseTo(7500, 2);
  });

  it('2. downgrades frontier model to cheaper capable model when quality is good_enough', () => {
    const result = optimizeWorkloadLine({
      id: '1',
      name: 'Support Bot',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 1_000_000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: 'classification',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    expect(result.recommendedModel.id).not.toBe('gpt-4o');
    expect(result.savingsBreakdown.downgrade).toBeGreaterThan(0);
  });

  it('3. prevents double-counting: caching applies to NEW model, not old frontier model', () => {
    const result = optimizeWorkloadLine({
      id: '2',
      name: 'RAG Search',
      provider: 'anthropic',
      modelId: 'claude-3-5-sonnet',
      requestsPerMonth: 1_000_000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: 'rag_qa',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0.8,
      batchableShare: 0,
    });
    const totalSaved =
      result.savingsBreakdown.downgrade +
      result.savingsBreakdown.caching +
      result.savingsBreakdown.batch +
      result.savingsBreakdown.routing;
    expect(totalSaved).toBeLessThanOrEqual(result.currentMonthlyCost);
  });

  it('4. respects must_stay_frontier constraint and applies routing instead of downgrade', () => {
    const result = optimizeWorkloadLine({
      id: '3',
      name: 'High-stakes Chat',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 500_000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'must_stay_frontier',
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    expect(result.recommendedModel.tier).toBe('frontier');
    expect(result.savingsBreakdown.routing).toBeGreaterThan(0);
  });

  it('5. skips batch discount when target model does not support batch API', () => {
    const result = optimizeWorkloadLine({
      id: '4',
      name: 'DeepSeek Code',
      provider: 'deepseek',
      modelId: 'deepseek-chat',
      requestsPerMonth: 100_000,
      avgInputTokens: 1000,
      avgOutputTokens: 1000,
      taskType: 'code_generation',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0,
      batchableShare: 1.0,
    });
    if (!result.recommendedModel.supportsBatch) {
      expect(result.savingsBreakdown.batch).toBe(0);
    }
  });

  it('6. applies Meterline 20% committed capacity discount on top of optimized spend', () => {
    const result = optimizeWorkloadLine({
      id: '5',
      name: 'Batch Job',
      provider: 'openai',
      modelId: 'gpt-4o',
      requestsPerMonth: 1_000_000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: 'summarisation',
      qualityRequirement: 'cheapest_that_works',
      repeatedPrefixShare: 0.5,
      batchableShare: 0.5,
    });
    expect(result.withMeterlineMonthlyCost).toBeCloseTo(
      result.optimizedMonthlyCost * 0.8,
      2
    );
  });

  it('7. validates well-formed LLM intake JSON via Zod schema', () => {
    const validPayload = {
      lines: [
        {
          name: 'Ticket Tagger',
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: 200000,
          avgInputTokens: 800,
          avgOutputTokens: 100,
          taskType: 'classification',
          qualityRequirement: 'cheapest_that_works',
          repeatedPrefixShare: 0.5,
          batchableShare: 1,
        },
      ],
    };
    const parsed = IntakeResponseSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
  });

  it('8. rejects malformed LLM intake JSON (negative tokens or invalid task)', () => {
    const badPayload = {
      lines: [
        {
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: -50,
          avgInputTokens: 0,
          avgOutputTokens: 100,
          taskType: 'unknown_task',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 1.5,
          batchableShare: 0,
        },
      ],
    };
    const parsed = IntakeResponseSchema.safeParse(badPayload);
    expect(parsed.success).toBe(false);
  });
});
