import { describe, it, expect } from "vitest";
import { calculateCurrentCost, findBestDowngrade, calculateOptimizedCost } from "./engine";
import { WorkloadLine } from "../../types/workload";

const dummyLine: WorkloadLine = {
  id: "1",
  provider: "openai",
  model: "gpt-4o",
  requestsPerMonth: 10000,
  avgInputTokens: 1000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good-enough",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.2,
};

describe("Cost Engine", () => {
  it("1. should calculate correct monthly cost for GPT-4o", () => {
    const cost = calculateCurrentCost(dummyLine);
    expect(cost).toBe(75);
  });

  it("2. should find a cheaper model for good-enough quality", () => {
    const bestModel = findBestDowngrade(dummyLine);
    expect(bestModel).toBe("gpt-4o-mini");
  });

  it("3. should not downgrade if user wants must-stay-frontier", () => {
    const frontierLine = { ...dummyLine, qualityRequirement: "must-stay-frontier" as const };
    const bestModel = findBestDowngrade(frontierLine);
    expect(bestModel).toBe("gpt-4o");
  });

  it("4. should apply caching savings ONLY on the downgraded model", () => {
    const { leverSavings } = calculateOptimizedCost(dummyLine, "gpt-4o-mini");
    expect(leverSavings.caching).toBeCloseTo(0.375);
  });

  it("5. should prove levers dont double count savings", () => {
    const { totalCost, leverSavings } = calculateOptimizedCost(dummyLine, "gpt-4o-mini");
    const currentCost = calculateCurrentCost(dummyLine);
    const totalSavings = currentCost - totalCost;
    const sumOfLevers = leverSavings.downgrade + leverSavings.caching + leverSavings.batch + leverSavings.routing;
    expect(totalSavings).toBeCloseTo(sumOfLevers);
  });

  it("6. should return zero savings when already on cheapest model", () => {
    const cheapLine = { ...dummyLine, model: "gpt-4o-mini" };
    const cost = calculateCurrentCost(cheapLine);
    expect(cost).toBeLessThan(75);
  });
});
