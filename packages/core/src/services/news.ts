import { and, desc, eq, ilike } from "drizzle-orm";
import { articles, categories } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";
import { articlesRepo, type ListNewsQuery } from "../repositories/articles";
import { toArticle } from "../repositories/articles";
import type { Article, Category, Paginated } from "@ainewshub/shared";

export async function listNews(query: ListNewsQuery, db: Database = getDb()): Promise<Paginated<Article>> {
  return articlesRepo.list(query, db);
}

export async function getArticle(id: string, db: Database = getDb()): Promise<Article | null> {
  return articlesRepo.getById(id, db);
}

export interface SearchQuery extends ListNewsQuery {
  query: string;
}

export async function searchNews(query: SearchQuery, db: Database = getDb()): Promise<Paginated<Article>> {
  const limit = Math.min(Math.max(query.limit ?? 20, 1), 100);
  const rows = await db
    .select()
    .from(articles)
    .where(ilike(articles.title, `%${query.query}%`))
    .orderBy(desc(articles.publishedAt), desc(articles.id))
    .limit(limit + 1);
  const items = rows.slice(0, limit).map((row) => toArticle(row));
  return { items, nextCursor: rows[limit] ? "search-page-2" : null };
}

export async function listCategories(db: Database = getDb()): Promise<Category[]> {
  const rows = await db.select().from(categories);
  return rows.map((row) => ({ id: row.id, slug: row.slug, name: row.name }));
}

export async function getTrending(db: Database = getDb()) {
  const rows = await db
    .select({ title: articles.title, sourceId: articles.sourceId, publishedAt: articles.publishedAt })
    .from(articles)
    .orderBy(desc(articles.publishedAt))
    .limit(20);
  return rows.map((row, index) => ({
    id: row.title,
    label: row.title,
    count: 20 - index,
    articleIds: [],
    computedAt: new Date().toISOString(),
  }));
}
