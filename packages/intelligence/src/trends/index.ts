import type { Article, TrendingTopic } from "@ainewshub/shared";

const STOP = new Set(["the", "and", "for", "with", "from", "that", "this", "new", "its", "has", "into"]);

export function computeTrends(articles: Article[]): TrendingTopic[] {
  const counts = new Map<string, { count: number; ids: string[] }>();
  for (const article of articles) {
    const words = new Set(
      article.title
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length > 3 && !STOP.has(word)),
    );
    for (const word of words) {
      const entry = counts.get(word) ?? { count: 0, ids: [] };
      entry.count += 1;
      entry.ids.push(article.id);
      counts.set(word, entry);
    }
  }
  return [...counts.entries()]
    .filter(([, value]) => value.count > 1)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10)
    .map(([label, value]) => ({
      id: label,
      label,
      count: value.count,
      articleIds: [...new Set(value.ids)],
      computedAt: new Date().toISOString(),
    }));
}
