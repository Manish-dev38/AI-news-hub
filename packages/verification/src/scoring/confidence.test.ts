import { describe, expect, it } from "vitest";
import { calculateConfidence, type ConfidenceInput } from "./confidence";

const strong: ConfidenceInput = {
  relevance: 1,
  quality: 1,
  primaryAvailable: true,
  independentCount: 3,
  contradictions: 0,
  sourceReliability: 1,
  freshness: 1,
  contentComplete: true,
};

const weak: ConfidenceInput = {
  relevance: 0.2,
  quality: 0.1,
  primaryAvailable: false,
  independentCount: 0,
  contradictions: 0,
  sourceReliability: 0.2,
  freshness: 0.3,
  contentComplete: false,
};

describe("confidence calculation", () => {
  it("is reproducible for the same input", () => {
    expect(calculateConfidence(strong)).toEqual(calculateConfidence(strong));
  });

  it("keeps confidence low when evidence is weak or inaccessible", () => {
    expect(calculateConfidence(weak).score).toBeLessThan(25);
  });

  it("stores a breakdown whose weighted components explain the score", () => {
    const result = calculateConfidence(strong);
    expect(result.breakdown).toHaveProperty("relevance");
    expect(result.breakdown).toHaveProperty("independentCorroboration");
    expect(result.score).toBe(100);
  });

  it("reduces confidence when contradictions are present", () => {
    expect(calculateConfidence({ ...strong, contradictions: 1 }).score).toBeLessThan(100);
  });
});
