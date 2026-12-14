import type { LLMProvider, TextResult } from "@ainewshub/core";
import type { Article } from "@ainewshub/shared";

export async function summarizeArticle(
  article: Article,
  provider: LLMProvider | null,
  cache: Map<string, string>,
): Promise<TextResult & { excerptOnly: boolean }> {
  const cached = cache.get(article.id);
  if (cached) {
    return { text: cached, available: true, provider: "cache", model: "cache", excerptOnly: true };
  }
  const source = `${article.title}\n${article.excerpt ?? ""}`;
  const result = provider?.available
    ? await provider.summarize(source)
    : { text: article.excerpt ?? article.title, available: false, provider: "deterministic", model: "excerpt" };
  if (result.text) cache.set(article.id, result.text);
  return { ...result, excerptOnly: true };
}

export function keyTakeaways(article: Article): string[] {
  return (article.excerpt ?? article.title)
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
}
