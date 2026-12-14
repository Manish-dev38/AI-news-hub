export const SOURCE_STATUSES = ["active", "inactive", "failed", "needs_review"] as const;
export const VERDICTS = [
  "supported",
  "corroborated",
  "partially_supported",
  "unverified",
  "contradicted",
  "insufficient_evidence",
] as const;
export const CREDIBILITY_STATUSES = [
  "trusted",
  "generally_reliable",
  "needs_review",
  "unverified",
  "suspended",
] as const;
export const CLAIM_TYPES = [
  "fact",
  "opinion",
  "prediction",
  "speculation",
  "marketing",
  "interpretation",
] as const;
export const LLM_ROLES = ["cheap", "claim", "evidence", "reasoning", "digest"] as const;

export const CATEGORIES = [
  "ai-models-releases",
  "ai-research",
  "ai-agents",
  "open-source-ai",
  "ai-startups",
  "ai-infrastructure",
  "ai-funding",
  "machine-learning",
  "llms",
  "robotics",
] as const;

export const THEME = {
  background: "#0A0A0A",
  secondaryBackground: "#111111",
  card: "#171717",
  accent: "#FF6B00",
  accentSecondary: "#FF8A00",
  text: "#FFFFFF",
  textSecondary: "#A1A1AA",
  border: "#262626",
} as const;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const VERIFICATION_PIPELINE_VERSION = "1.0.0";
