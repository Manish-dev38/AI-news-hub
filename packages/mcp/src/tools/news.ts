import { z } from "zod";
import { getArticle, getTrending, listNews, searchNews } from "@ainewshub/core";
import { PaginationSchema } from "@ainewshub/shared";
import { failed, structured, type ToolDefinition } from "./shared";

const byId = z.object({ articleId: z.string().uuid() });

async function safe(handler: () => Promise<unknown>) {
  try {
    return structured(await handler());
  } catch (error) {
    return failed(error);
  }
}

export const newsTools: ToolDefinition[] = [
  {
    name: "get_latest_news",
    description: "Get the latest AI news articles with cursor pagination.",
    schema: PaginationSchema,
    handler: (args) => safe(() => listNews({ cursor: args.cursor, limit: args.limit })),
  },
  {
    name: "search_news",
    description: "Search article titles by keyword.",
    schema: PaginationSchema.extend({ q: z.string().min(1).max(200) }),
    handler: (args) => safe(() => searchNews({ query: args.q, limit: args.limit })),
  },
  {
    name: "get_news_by_source",
    description: "Get articles from one publisher.",
    schema: PaginationSchema.extend({ sourceId: z.string().uuid() }),
    handler: (args) => safe(() => listNews({ sourceId: args.sourceId, limit: args.limit })),
  },
  {
    name: "get_news_by_category",
    description: "Get articles in one category.",
    schema: PaginationSchema.extend({ category: z.string().min(1) }),
    handler: (args) => safe(() => listNews({ categoryId: args.category, limit: args.limit })),
  },
  {
    name: "get_trending_topics",
    description: "Get currently trending AI topics.",
    schema: z.object({}),
    handler: () => safe(() => getTrending()),
  },
  {
    name: "get_related_articles",
    description: "Get articles related to a given article.",
    schema: byId.extend({ limit: z.coerce.number().int().min(1).max(50).default(10) }),
    handler: (args) => safe(async () => {
      const article = await getArticle(args.articleId);
      return article ? (await listNews({ limit: args.limit })).items.filter((item) => item.id !== article.id) : [];
    }),
  },
  {
    name: "get_article_details",
    description: "Get full metadata and permitted excerpt for one article.",
    schema: byId,
    handler: (args) => safe(async () => (await getArticle(args.articleId)) ?? { error: "Article not found" }),
  },
];
