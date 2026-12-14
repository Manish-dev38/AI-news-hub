import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sources } from "./sources";

export const collectionLogs = pgTable(
  "collection_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id").references(() => sources.id, { onDelete: "set null" }),
    status: text("status").notNull(),
    articlesFound: integer("articles_found").notNull().default(0),
    articlesInserted: integer("articles_inserted").notNull().default(0),
    articlesUpdated: integer("articles_updated").notNull().default(0),
    error: text("error"),
    durationMs: integer("duration_ms").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("collection_logs_created_at_idx").on(table.createdAt)],
);

export const collectionJobs = pgTable("collection_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  lockedAt: timestamp("locked_at", { withTimezone: true }),
  lockedBy: text("locked_by"),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
  cursor: text("cursor"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
