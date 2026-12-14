import { bookmarksRepo } from "../repositories/bookmarks";
import { getDb, type Database } from "@ainewshub/database/client";

export const bookmarksService = {
  list(userId: string, keyword?: string, db: Database = getDb()) {
    return bookmarksRepo.list(userId, keyword, db);
  },
  async add(userId: string, articleId: string, collection?: string, db: Database = getDb()) {
    await bookmarksRepo.add(userId, articleId, collection, db);
    return { userId, articleId, collection: collection ?? "default" };
  },
  async remove(userId: string, bookmarkId: string, db: Database = getDb()) {
    await bookmarksRepo.remove(userId, bookmarkId, db);
    return { removed: bookmarkId };
  },
  markRead(userId: string, articleId: string, read: boolean, db: Database = getDb()) {
    return bookmarksRepo.markRead(userId, articleId, read, db);
  },
};
