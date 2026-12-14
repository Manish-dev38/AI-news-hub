import { and, desc, eq, ilike } from "drizzle-orm";
import { articles, bookmarks, readingHistory } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";

export const bookmarksRepo = {
  async list(userId: string, keyword?: string, db: Database = getDb()) {
    const where = eq(bookmarks.userId, userId);
    const rows = await db
      .select({ article: articles, collection: bookmarks.collection })
      .from(bookmarks)
      .innerJoin(articles, eq(articles.id, bookmarks.articleId))
      .where(keyword ? and(where, ilike(articles.title, `%${keyword}%`)) : where)
      .orderBy(desc(bookmarks.createdAt));
    return rows;
  },

  async add(userId: string, articleId: string, collection = "default", db: Database = getDb()) {
    await db.insert(bookmarks).values({ userId, articleId, collection }).onConflictDoNothing();
  },

  async remove(userId: string, bookmarkId: string, db: Database = getDb()) {
    await db.delete(bookmarks).where(and(eq(bookmarks.id, bookmarkId), eq(bookmarks.userId, userId)));
  },

  async markRead(userId: string, articleId: string, read: boolean, db: Database = getDb()) {
    await db
      .insert(readingHistory)
      .values({ userId, articleId, read })
      .onConflictDoUpdate({ target: [readingHistory.userId, readingHistory.articleId], set: { read, readAt: new Date() } });
  },
};
