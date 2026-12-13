// src/lib/cost-engine/engine.test.ts
import { describe, it, expect } from "vitest";
import {
  calculateCurrentCost,
  findBestDowngrade,
  calculateOptimizedCost,
} from "./engine";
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
  repeatedPrefixShare: 0.5, // 50% cache ho sakta hai
  batchableShare: 0.2, // 20% batch ho sakta hai
};

describe("Cost Engine", () => {
  it("1. should calculate correct monthly cost for GPT-4o", () => {
    const cost = calculateCurrentCost(dummyLine);
    expect(cost).toBe(75); // (10000*1000/1M * $2.5) + (10000*500/1M * $10) = $25 + $50
  });

  it("2. should find a cheaper model for 'good-enough' quality", () => {
    const bestModel = findBestDowngrade(dummyLine);
    expect(bestModel).toBe("gpt-4o-mini");
  });

  it("3. should not downgrade if user wants 'must-stay-frontier'", () => {
    const frontierLine = {
      ...dummyLine,
      qualityRequirement: "must-stay-frontier" as const,
    };
    const bestModel = findBestDowngrade(frontierLine);
    expect(bestModel).toBe("gpt-4o"); // Should stay same
  });

  it("4. should apply caching savings ONLY on the downgraded model", () => {
    const { leverSavings } = calculateOptimizedCost(dummyLine, "gpt-4o-mini");

    // 50% of 10M input tokens (5M) cached on gpt-4o-mini ($0.15 -> $0.075)
    // Savings = (5M/1M) * (0.15 - 0.075) = 5 * 0.075 = $0.375
    expect(leverSavings.caching).toBeCloseTo(0.375);
  });

  it("5. should prove levers don't double count savings", () => {
    const { totalCost, leverSavings } = calculateOptimizedCost(
      dummyLine,
      "gpt-4o-mini",
    );
    const currentCost = calculateCurrentCost(dummyLine);

    // Total savings = Downgrade + Caching + Batch
    const totalSavings = currentCost - totalCost;
    const sumOfLevers =
      leverSavings.downgrade +
      leverSavings.caching +
      leverSavings.batch +
      leverSavings.routing;

    // Dono equal hone chahiye (proves no double counting)
    expect(totalSavings).toBeCloseTo(sumOfLevers);
  });
});
