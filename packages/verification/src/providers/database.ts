import { articles } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";
import { ilike } from "drizzle-orm";
import type { EvidenceDocument, EvidenceHit } from "@ainewshub/shared";
import { assertSafeUrl } from "@ainewshub/feeds";
import { documentFromHit, type EvidenceSearchProvider } from "./evidence";

export function createDatabaseEvidenceProvider(db: Database = getDb()): EvidenceSearchProvider {
  return {
    name: "database",
    async search(query: string): Promise<EvidenceHit[]> {
      const terms = query.split(/\s+/).filter((word) => word.length > 3).slice(0, 4);
      if (!terms.length) return [];
      const rows = await db
        .select()
        .from(articles)
        .where(ilike(articles.title, `%${terms[0]}%`))
        .limit(10);
      return rows.map((row) => ({
        url: row.originalUrl,
        title: row.title,
        publisher: "",
        publishedAt: row.publishedAt.toISOString(),
        snippet: row.excerpt ?? "",
        tier: 2 as const,
      }));
    },
    async fetch(url: string): Promise<EvidenceDocument | null> {
      try {
        await assertSafeUrl(url);
        const response = await fetch(url, { redirect: "follow", headers: { "user-agent": "AI-News-Hub/1.0" } });
        if (!response.ok) return null;
        const text = await response.text();
        return documentFromHit(
          { url, title: url, snippet: "", tier: 2 },
          text.slice(0, 20000),
        );
      } catch {
        return null;
      }
    },
  };
}
