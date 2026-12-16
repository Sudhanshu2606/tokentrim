import { describe, it, expect } from "vitest";
import { IntakeResponseSchema } from "./schema";

describe("IntakeResponseSchema", () => {
  it("accepts valid intake JSON", () => {
    const valid = {
      lines: [{ model: "gpt-4o", requestsPerMonth: 10000, avgInputTokens: 1000, avgOutputTokens: 500, taskType: "chat" }],
    };
    expect(() => IntakeResponseSchema.parse(valid)).not.toThrow();
  });

  it("rejects missing required fields", () => {
    const invalid = { lines: [{ model: "gpt-4o" }] };
    expect(() => IntakeResponseSchema.parse(invalid)).toThrow();
  });
});
