import { and, desc, eq, lt, or, sql } from "drizzle-orm";
import { articles } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";
import type { Article, Paginated } from "@ainewshub/shared";
import { decodeCursor, encodeCursor } from "./pagination";

export interface ListNewsQuery {
  cursor?: string;
  limit?: number;
  sourceId?: string;
  categoryId?: string;
  keyword?: string;
  from?: string;
  to?: string;
}

export function toArticle(row: typeof articles.$inferSelect): Article {
  return {
    id: row.id,
    sourceId: row.sourceId,
    title: row.title,
    originalUrl: row.originalUrl,
    publishedAt: row.publishedAt.toISOString(),
    canonicalUrl: row.canonicalUrl,
    normalizedUrl: row.normalizedUrl,
    fingerprint: row.fingerprint,
    author: row.author,
    excerpt: row.excerpt,
    thumbnailUrl: row.thumbnailUrl,
    language: row.language,
    createdAt: row.createdAt.toISOString(),
  };
}

export interface ArticleInsert {
  sourceId: string;
  groupId?: string | null;
  title: string;
  originalUrl: string;
  canonicalUrl?: string | null;
  normalizedUrl?: string | null;
  fingerprint?: string | null;
  author?: string | null;
  excerpt?: string | null;
  thumbnailUrl?: string | null;
  publishedAt: Date;
}

export const articlesRepo = {
  async list(query: ListNewsQuery, db: Database = getDb()): Promise<Paginated<Article>> {
    const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);
    const cursor = decodeCursor(query.cursor);
    const filters = [];
    if (query.sourceId) filters.push(eq(articles.sourceId, query.sourceId));
    if (cursor) {
      filters.push(
        or(
          lt(articles.publishedAt, new Date(cursor.publishedAt)),
          and(eq(articles.publishedAt, new Date(cursor.publishedAt)), lt(articles.id, cursor.id)),
        ),
      );
    }
    const rows = await db
      .select()
      .from(articles)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(articles.publishedAt), desc(articles.id))
      .limit(limit + 1);
    const items = rows.slice(0, limit).map((row) => toArticle(row as unknown as typeof articles.$inferSelect));
    const next = rows[limit];
    return {
      items,
      nextCursor: next ? encodeCursor({ publishedAt: next.publishedAt.toISOString(), id: next.id }) : null,
    };
  },

  async getById(id: string, db: Database = getDb()): Promise<Article | null> {
    const rows = await db.select().from(articles).where(eq(articles.id, id)).limit(1);
    return rows[0] ? toArticle(rows[0] as unknown as typeof articles.$inferSelect) : null;
  },

  async upsertMany(items: ArticleInsert[], db: Database = getDb()): Promise<{ inserted: number }> {
    if (!items.length) return { inserted: 0 };
    await db
      .insert(articles)
      .values(items)
      .onConflictDoUpdate({
        target: articles.originalUrl,
        set: {
          title: sql`excluded.title`,
          excerpt: sql`excluded.excerpt`,
          thumbnailUrl: sql`excluded.thumbnail_url`,
        },
      });
    return { inserted: items.length };
  },
};
