import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sources } from "./sources";

export const articleGroups = pgTable("article_groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  topic: text("topic").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const articles = pgTable(
  "articles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    groupId: uuid("group_id").references(() => articleGroups.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    originalUrl: text("original_url").notNull(),
    canonicalUrl: text("canonical_url"),
    normalizedUrl: text("normalized_url"),
    fingerprint: text("fingerprint"),
    author: text("author"),
    excerpt: text("excerpt"),
    thumbnailUrl: text("thumbnail_url"),
    language: text("language"),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("articles_original_url_idx").on(table.originalUrl),
    uniqueIndex("articles_canonical_url_idx").on(table.canonicalUrl),
    uniqueIndex("articles_fingerprint_idx").on(table.fingerprint),
    index("articles_published_at_id_idx").on(table.publishedAt, table.id),
    index("articles_source_idx").on(table.sourceId),
    index("articles_group_idx").on(table.groupId),
  ],
);
