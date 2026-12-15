import { z } from "zod";
import { bookmarksService } from "@ainewshub/core";
import { MCP_USER_ID } from "../auth/index";
import { failed, structured, type ToolDefinition } from "./shared";

async function safe(handler: () => Promise<unknown>) {
  try {
    return structured(await handler());
  } catch (error) {
    return failed(error);
  }
}

export const libraryTools: ToolDefinition[] = [
  {
    name: "save_article",
    description: "Save an article to your personal library.",
    schema: z.object({ articleId: z.string().uuid(), collection: z.string().min(1).max(60).default("default") }),
    handler: (args) => safe(() => bookmarksService.add(MCP_USER_ID, args.articleId, args.collection)),
  },
  {
    name: "get_saved_articles",
    description: "List saved articles.",
    schema: z.object({ limit: z.coerce.number().int().min(1).max(100).default(20) }),
    handler: (args) => safe(async () => (await bookmarksService.list(MCP_USER_ID)).slice(0, args.limit)),
  },
  {
    name: "mark_article_read",
    description: "Mark an article as read or unread.",
    schema: z.object({ articleId: z.string().uuid(), read: z.boolean().default(true) }),
    handler: (args) => safe(() => bookmarksService.markRead(MCP_USER_ID, args.articleId, args.read)),
  },
  {
    name: "search_saved_articles",
    description: "Search your saved articles by keyword.",
    schema: z.object({ q: z.string().min(1).max(200), limit: z.coerce.number().int().min(1).max(100).default(20) }),
    handler: (args) => safe(async () => (await bookmarksService.list(MCP_USER_ID, args.q)).slice(0, args.limit)),
  },
];
