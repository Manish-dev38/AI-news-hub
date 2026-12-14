import type { Article } from "@ainewshub/shared";

const RULES: Record<string, RegExp> = {
  "ai-models-releases": /\b(model|release|launch|gpt|gemini|claude|llama|version|context window)\b/i,
  "ai-research": /\b(research|paper|arxiv|study|benchmark|method)\b/i,
  "ai-agents": /\b(agent|agents|autonomous|tool use)\b/i,
  "open-source-ai": /\b(open source|open-source|ollama|hugging face|weights)\b/i,
  "ai-startups": /\b(startup|founder|company)\b/i,
  "ai-infrastructure": /\b(infrastructure|gpu|chip| nvidia|data center|serving)\b/i,
  "ai-funding": /\b(funding|raises|investment|series [a-e]|valuation)\b/i,
  "machine-learning": /\b(machine learning|training|dataset|neural)\b/i,
  llms: /\b(llm|large language model|transformer|tokens)\b/i,
  robotics: /\b(robot|robotics|humanoid|autonomous vehicle)\b/i,
};

export function categorize(article: Article): string[] {
  const text = `${article.title} ${article.excerpt ?? ""}`;
  return Object.entries(RULES)
    .filter(([, pattern]) => pattern.test(text))
    .map(([slug]) => slug);
}
