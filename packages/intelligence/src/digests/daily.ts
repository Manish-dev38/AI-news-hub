import type { LLMProvider } from "@ainewshub/core";
import type { Article, DailyDigest } from "@ainewshub/shared";
import { categorize } from "../categorization/rules";

export function buildDailyDigest(articles: Article[], provider: LLMProvider | null): DailyDigest {
  const grouped = new Map<string, Article[]>();
  for (const article of articles) {
    const section = categorize(article)[0] ?? "general";
    grouped.set(section, [...(grouped.get(section) ?? []), article]);
  }
  const sections = [...grouped.entries()].map(([title, items]) => ({
    title,
    articleIds: items.map((item) => item.id),
    summary: provider?.available ? "" : items.map((item) => item.title).join(". "),
  }));
  return {
    id: `digest-${new Date().toISOString().slice(0, 10)}`,
    date: new Date().toISOString().slice(0, 10),
    headline: `AI briefing — ${articles.length} stories`,
    sections,
    generatedAt: new Date().toISOString(),
  };
}
