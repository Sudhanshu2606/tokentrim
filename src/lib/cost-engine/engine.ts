// src/lib/cost-engine/engine.ts
import { PRICING } from "./pricing";
import { WorkloadLine } from "../../types/workload";
import { MODEL_TIERS, getRequiredTier } from "./tiers";

export function calculateCurrentCost(line: WorkloadLine): number {
  const modelInfo = PRICING.find(
    (p) => p.provider === line.provider && p.model === line.model,
  );
  if (!modelInfo)
    throw new Error(`Pricing not found for ${line.provider} - ${line.model}`);

  const totalInputTokens = line.requestsPerMonth * line.avgInputTokens;
  const totalOutputTokens = line.requestsPerMonth * line.avgOutputTokens;

  const inputCost = (totalInputTokens / 1_000_000) * modelInfo.inputPer1M;
  const outputCost = (totalOutputTokens / 1_000_000) * modelInfo.outputPer1M;

  return inputCost + outputCost;
}

// Naya Function: Sasta model dhundhna quality requirement ke hisaab se
export function findBestDowngrade(line: WorkloadLine): string {
  const requiredTier = getRequiredTier(line.qualityRequirement);

  // Agar user bole "frontier" chahiye, toh hum same model recommend karenge (koi downgrade nahi)
  if (requiredTier === "frontier" && MODEL_TIERS[line.model] === "frontier") {
    return line.model;
  }

  // Baaki cases mein hum same provider ka sasta model dhundhenge
  const sameProviderModels = PRICING.filter(
    (p) => p.provider === line.provider,
  );

  // Sabse sasta model chuno jo required tier ko meet kare
  let bestModel = line.model;
  let lowestCost = Infinity;

  for (const p of sameProviderModels) {
    const tier = MODEL_TIERS[p.model];
    // Check karo ki model ki quality user ki requirement se kam toh nahi hai
    if (
      tier === requiredTier ||
      (requiredTier === "small" && tier !== "frontier")
    ) {
      // Rough cost estimate (input + output)
      const cost = p.inputPer1M + p.outputPer1M;
      if (cost < lowestCost) {
        lowestCost = cost;
        bestModel = p.model;
      }
    }
  }
  return bestModel;
}

// Naya Function: Caching, Batch aur Routing ka math (Double counting bachane ke liye)
export function calculateOptimizedCost(
  line: WorkloadLine,
  newModelName: string,
): {
  totalCost: number;
  leverSavings: {
    downgrade: number;
    caching: number;
    batch: number;
    routing: number;
  };
} {
  const oldModelInfo = PRICING.find((p) => p.model === line.model)!;
  const newModelInfo = PRICING.find((p) => p.model === newModelName)!;

  const currentCost = calculateCurrentCost(line);

  // 1. DOWNGRADE
  const baseInputTokens = line.requestsPerMonth * line.avgInputTokens;
  const baseOutputTokens = line.requestsPerMonth * line.avgOutputTokens;

  let newBaseCost =
    (baseInputTokens / 1_000_000) * newModelInfo.inputPer1M +
    (baseOutputTokens / 1_000_000) * newModelInfo.outputPer1M;

  const downgradeSavings = Math.max(0, currentCost - newBaseCost);

  // 2. CACHING (Sirf naye model pe apply hoga, double counting se bachne ke liye)
  let cachingSavings = 0;
  if (newModelInfo.cacheReadPer1M && line.repeatedPrefixShare > 0) {
    const cacheableInputTokens = baseInputTokens * line.repeatedPrefixShare;
    const nonCacheableInputTokens = baseInputTokens - cacheableInputTokens;

    // Purana cost (naye model pe) vs naya cost (caching ke saath)
    const costWithoutCache =
      (cacheableInputTokens / 1_000_000) * newModelInfo.inputPer1M;
    const costWithCache =
      (cacheableInputTokens / 1_000_000) * newModelInfo.cacheReadPer1M;

    cachingSavings = costWithoutCache - costWithCache;
    newBaseCost -= cachingSavings; // Cost kam ho gayi
  }

  // 3. BATCH (Jo requests 24 hr wait kar sakti hain)
  let batchSavings = 0;
  if (newModelInfo.batchInputPer1M && line.batchableShare > 0) {
    // Batch sirf un requests pe apply hoga jo wait kar sakti hain
    const batchableRequests = line.requestsPerMonth * line.batchableShare;
    const nonBatchableRequests = line.requestsPerMonth - batchableRequests;

    const batchInputTokens = batchableRequests * line.avgInputTokens;
    const batchOutputTokens = batchableRequests * line.avgOutputTokens;

    const regularInputCost =
      (batchInputTokens / 1_000_000) * newModelInfo.inputPer1M;
    const batchInputCost =
      (batchInputTokens / 1_000_000) * newModelInfo.batchInputPer1M;

    batchSavings = regularInputCost - batchInputCost;
    newBaseCost -= batchSavings;
  }

  // 4. ROUTING (Assume karte hain 30% easy requests chhote model pe jayenge)
  // Note: Abhi ke liye hum routing savings ko 0 rakh rahe hain, kal isko detail mein karenge
  let routingSavings = 0;

  return {
    totalCost: newBaseCost,
    leverSavings: {
      downgrade: downgradeSavings,
      caching: cachingSavings,
      batch: batchSavings,
      routing: routingSavings,
    },
  };
}
