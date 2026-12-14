import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const sources = pgTable(
  "sources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    url: text("url").notNull().unique(),
    homepageUrl: text("homepage_url"),
    format: text("format"),
    status: text("status").notNull().default("inactive"),
    lastAttemptedAt: timestamp("last_attempted_at", { withTimezone: true }),
    lastSuccessfulAt: timestamp("last_successful_at", { withTimezone: true }),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("sources_status_idx").on(table.status)],
);
