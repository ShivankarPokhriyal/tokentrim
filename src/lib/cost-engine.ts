import { MODELS, ModelSpec } from './pricing-data';
import { WorkloadLine } from './schema';

export interface LineOptimizationResult {
  lineId: string;
  lineName: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  topThreeOptions: { model: ModelSpec; monthlyCost: number; tradeoff: string }[];
  currentMonthlyCost: number;
  savingsBreakdown: {
    downgrade: number;
    routing: number;
    caching: number;
    batch: number;
    meterlineCommitted: number;
  };
  optimizedMonthlyCost: number;
  withMeterlineMonthlyCost: number;
  reason: string;
}

export function calcRawMonthlyCost(
  model: ModelSpec,
  reqs: number,
  inTok: number,
  outTok: number
): number {
  const totalIn = (reqs * inTok) / 1_000_000;
  const totalOut = (reqs * outTok) / 1_000_000;
  return totalIn * model.inputPer1M + totalOut * model.outputPer1M;
}

export function optimizeWorkloadLine(line: WorkloadLine): LineOptimizationResult {
  const currentModel = MODELS.find((m) => m.id === line.modelId) || MODELS[0];
  const currentMonthlyCost = calcRawMonthlyCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const allowedTiers =
    line.qualityRequirement === 'must_stay_frontier'
      ? ['frontier']
      : line.qualityRequirement === 'good_enough'
      ? ['frontier', 'mid']
      : ['frontier', 'mid', 'small'];

  const candidates = MODELS.filter(
    (m) => allowedTiers.includes(m.tier) && m.strongTasks.includes(line.taskType)
  )
    .map((m) => ({
      model: m,
      cost: calcRawMonthlyCost(
        m,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ),
    }))
    .sort((a, b) => a.cost - b.cost);

  const bestCandidate =
    candidates[0] && candidates[0].cost < currentMonthlyCost
      ? candidates[0].model
      : currentModel;

  const postDowngradeCost = calcRawMonthlyCost(
    bestCandidate,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const downgradeSavings = Math.max(0, currentMonthlyCost - postDowngradeCost);
  let runningCost = postDowngradeCost;

  let routingSavings = 0;
  if (bestCandidate.tier === 'frontier' && line.taskType !== 'agentic') {
    const smallFallback = MODELS.filter((m) => m.tier === 'small').sort(
      (a, b) => a.inputPer1M - b.inputPer1M
    )[0];
    const routedShare = 0.4;
    const smallCost = calcRawMonthlyCost(
      smallFallback,
      line.requestsPerMonth * routedShare,
      line.avgInputTokens,
      line.avgOutputTokens
    );
    const frontierSaved = postDowngradeCost * routedShare;
    routingSavings = Math.max(0, frontierSaved - smallCost);
    runningCost -= routingSavings;
  }

  const totalInMillions = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const cachedInMillions = totalInMillions * line.repeatedPrefixShare;
  const perTokenCacheDelta = Math.max(
    0,
    bestCandidate.inputPer1M - bestCandidate.cacheReadPer1M
  );
  const cachingSavings = cachedInMillions * perTokenCacheDelta;
  runningCost = Math.max(0, runningCost - cachingSavings);

  const batchSavings = bestCandidate.supportsBatch
    ? runningCost * line.batchableShare * 0.5
    : 0;
  runningCost = Math.max(0, runningCost - batchSavings);

  const meterlineSavings = runningCost * 0.2;
  const withMeterlineMonthlyCost = runningCost - meterlineSavings;

  const topThreeOptions = candidates.slice(0, 3).map((c) => ({
    model: c.model,
    monthlyCost: Number(c.cost.toFixed(2)),
    tradeoff:
      c.model.tier === 'frontier'
        ? 'Highest reasoning ceiling, higher token cost'
        : c.model.tier === 'mid'
        ? 'Best cost-to-intelligence ratio for production'
        : 'Ultra-low latency & cost; best for structured tasks',
  }));

  const reason =
    bestCandidate.id !== currentModel.id
      ? `Switching from ${currentModel.name} to ${bestCandidate.name} handles ${line.taskType} tasks at ${line.qualityRequirement.replace(/_/g, ' ')} quality for a fraction of the token price.`
      : `${currentModel.name} is already optimal for your quality constraints; savings come from caching, batching, and routing.`;

  return {
    lineId: line.id,
    lineName: line.name,
    currentModel,
    recommendedModel: bestCandidate,
    topThreeOptions,
    currentMonthlyCost: Number(currentMonthlyCost.toFixed(2)),
    savingsBreakdown: {
      downgrade: Number(downgradeSavings.toFixed(2)),
      routing: Number(routingSavings.toFixed(2)),
      caching: Number(cachingSavings.toFixed(2)),
      batch: Number(batchSavings.toFixed(2)),
      meterlineCommitted: Number(meterlineSavings.toFixed(2)),
    },
    optimizedMonthlyCost: Number(runningCost.toFixed(2)),
    withMeterlineMonthlyCost: Number(withMeterlineMonthlyCost.toFixed(2)),
    reason,
  };
}
