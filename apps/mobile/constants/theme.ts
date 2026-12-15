export const theme = {
  background: "#0A0A0A",
  surface: "#111111",
  card: "#171717",
  accent: "#FF6B00",
  accent2: "#FF8A00",
  text: "#FFFFFF",
  textSecondary: "#A1A1AA",
  border: "#262626",
  radius: 16,
  spacing: 16,
} as const;

export const CATEGORY_LABELS: Record<string, string> = {
  "ai-models-releases": "AI Models & Releases",
  "ai-research": "AI Research",
  "ai-agents": "AI Agents",
  "open-source-ai": "Open Source AI",
  "ai-startups": "AI Startups",
  "ai-infrastructure": "AI Infrastructure",
  "ai-funding": "AI Funding",
  "machine-learning": "Machine Learning",
  llms: "LLMs",
  robotics: "Robotics",
};

export const VERDICT_LABELS: Record<string, string> = {
  supported: "Supported",
  corroborated: "Corroborated",
  partially_supported: "Partially Supported",
  unverified: "Unverified",
  contradicted: "Contradicted",
  insufficient_evidence: "Insufficient Evidence",
};
