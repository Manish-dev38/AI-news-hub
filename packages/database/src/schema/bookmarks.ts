import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { articles } from "./articles";
import { users } from "./users";

export const bookmarks = pgTable(
  "bookmarks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    collection: text("collection").notNull().default("default"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("bookmarks_user_article_idx").on(table.userId, table.articleId),
    index("bookmarks_user_collection_idx").on(table.userId, table.collection),
  ],
);

export const readingHistory = pgTable(
  "reading_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    read: boolean("read").notNull().default(true),
    readAt: timestamp("read_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("reading_history_user_article_idx").on(table.userId, table.articleId)],
);

export const summaries = pgTable(
  "summaries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    keyTakeaways: jsonb("key_takeaways").$type<string[]>().notNull().default([]),
    provider: text("provider").notNull(),
    model: text("model").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("summaries_article_idx").on(table.articleId)],
);

export const userPreferences = pgTable("user_preferences", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  categories: jsonb("categories").$type<string[]>().notNull().default([]),
  sources: jsonb("sources").$type<string[]>().notNull().default([]),
  notificationsEnabled: boolean("notifications_enabled").notNull().default(false),
  briefingTime: text("briefing_time").notNull().default("08:00"),
  briefingTimezone: text("briefing_timezone").notNull().default("Asia/Kolkata"),
  mcpInfo: text("mcp_info"),
  aiProvider: text("ai_provider"),
});
