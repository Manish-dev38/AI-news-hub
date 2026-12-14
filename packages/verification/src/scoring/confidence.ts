export interface ConfidenceInput {
  relevance: number;
  quality: number;
  primaryAvailable: boolean;
  independentCount: number;
  contradictions: number;
  sourceReliability: number;
  freshness: number;
  contentComplete: boolean;
}

export interface ConfidenceResult {
  score: number;
  breakdown: Record<string, number>;
}

const WEIGHTS = {
  relevance: 0.25,
  quality: 0.2,
  primaryAvailable: 0.1,
  independentCorroboration: 0.15,
  sourceReliability: 0.1,
  freshness: 0.1,
  contentComplete: 0.1,
  contradictions: -0.2,
} as const;

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value * 100)));

/**
 * Confidence in the assessment, not the probability the claim is true.
 * Weights are fixed and deterministic; no LLM assigns the number.
 */
export function calculateConfidence(input: ConfidenceInput): ConfidenceResult {
  const breakdown: Record<string, number> = {
    relevance: input.relevance * WEIGHTS.relevance,
    quality: input.quality * WEIGHTS.quality,
    primaryAvailable: (input.primaryAvailable ? 1 : 0) * WEIGHTS.primaryAvailable,
    independentCorroboration: (Math.min(Math.max(input.independentCount, 0), 2) / 2) * WEIGHTS.independentCorroboration,
    sourceReliability: input.sourceReliability * WEIGHTS.sourceReliability,
    freshness: input.freshness * WEIGHTS.freshness,
    contentComplete: (input.contentComplete ? 1 : 0) * WEIGHTS.contentComplete,
    contradictions: input.contradictions > 0 ? WEIGHTS.contradictions : 0,
  };
  const total = Object.values(breakdown).reduce((sum, value) => sum + value, 0);
  return { score: clamp(total), breakdown };
}
