import { and, eq, isNull, lt, or } from "drizzle-orm";
import { collectionJobs, collectionLogs } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";

const LOCK_TTL_MS = 5 * 60 * 1000;

export const logsRepo = {
  async record(entry: typeof collectionLogs.$inferInsert, db: Database = getDb()) {
    await db.insert(collectionLogs).values(entry);
  },

  async acquireLock(name: string, holder: string, db: Database = getDb()): Promise<boolean> {
    await db.insert(collectionJobs).values({ name }).onConflictDoNothing();
    const staleBefore = new Date(Date.now() - LOCK_TTL_MS);
    const acquired = await db
      .update(collectionJobs)
      .set({ lockedAt: new Date(), lockedBy: holder })
      .where(
        and(
          eq(collectionJobs.name, name),
          or(isNull(collectionJobs.lockedAt), lt(collectionJobs.lockedAt, staleBefore)),
        ),
      )
      .returning({ id: collectionJobs.id });
    return acquired.length > 0;
  },

  async releaseLock(name: string, db: Database = getDb()) {
    await db
      .update(collectionJobs)
      .set({ lockedAt: null, lockedBy: null, lastRunAt: new Date() })
      .where(eq(collectionJobs.name, name));
  },
};
