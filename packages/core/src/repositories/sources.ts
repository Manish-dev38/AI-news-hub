import { eq } from "drizzle-orm";
import { sources } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";
import type { Source, SourceStatus } from "@ainewshub/shared";

export function toSource(row: typeof sources.$inferSelect): Source {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    status: row.status as SourceStatus,
    format: row.format as Source["format"],
    lastAttemptedAt: row.lastAttemptedAt?.toISOString() ?? null,
    lastSuccessfulAt: row.lastSuccessfulAt?.toISOString() ?? null,
    lastError: row.lastError,
    createdAt: row.createdAt.toISOString(),
  };
}

export const sourcesRepo = {
  async list(db: Database = getDb()): Promise<Source[]> {
    const rows = await db.select().from(sources);
    return rows.map(toSource);
  },

  async updateStatus(
    id: string,
    status: SourceStatus,
    error: string | null,
    db: Database = getDb(),
  ): Promise<void> {
    await db
      .update(sources)
      .set({
        status,
        lastError: error,
        lastAttemptedAt: new Date(),
        ...(status === "active" ? { lastSuccessfulAt: new Date() } : {}),
      })
      .where(eq(sources.id, id));
  },
};
