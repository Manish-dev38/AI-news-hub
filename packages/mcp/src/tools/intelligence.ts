import { z } from "zod";
import { getArticle, getLLMProvider, listNews } from "@ainewshub/core";
import { buildDailyDigest, categorize, computeTrends, summarizeArticle } from "@ainewshub/intelligence";
import { failed, structured, type ToolDefinition } from "./shared";

const byId = z.object({ articleId: z.string().uuid() });
const cache = new Map<string, string>();

async function safe(handler: () => Promise<unknown>) {
  try {
    return structured(await handler());
  } catch (error) {
    return failed(error);
  }
}

export const intelligenceTools: ToolDefinition[] = [
  {
    name: "get_daily_digest",
    description: "Generate today's AI digest from stored articles.",
    schema: z.object({}),
    handler: () => safe(async () => buildDailyDigest((await listNews({ limit: 50 })).items, getLLMProvider("digest"))),
  },
  {
    name: "summarize_article",
    description: "Summarize an article, using cached output when available.",
    schema: byId,
    handler: (args) => safe(async () => {
      const article = await getArticle(args.articleId);
      return article ? summarizeArticle(article, getLLMProvider("cheap"), cache) : { error: "Article not found" };
    }),
  },
  {
    name: "compare_coverage",
    description: "Compare how sources cover the same topic.",
    schema: z.object({ query: z.string().min(1), limit: z.coerce.number().int().min(1).max(50).default(10) }),
    handler: (args) => safe(async () => (await listNews({ limit: args.limit })).items.filter((item) => item.title.toLowerCase().includes(args.query.toLowerCase()))),
  },
  {
    name: "find_model_releases",
    description: "Find recent AI model release articles.",
    schema: z.object({ limit: z.coerce.number().int().min(1).max(50).default(20) }),
    handler: (args) => safe(async () => (await listNews({ limit: args.limit })).items.filter((item) => categorize(item).includes("ai-models-releases"))),
  },
  {
    name: "get_research_papers",
    description: "Find recent AI research articles.",
    schema: z.object({ limit: z.coerce.number().int().min(1).max(50).default(20) }),
    handler: (args) => safe(async () => (await listNews({ limit: args.limit })).items.filter((item) => categorize(item).includes("ai-research"))),
  },
  {
    name: "explain_ai_trend",
    description: "Explain a trending topic using stored coverage.",
    schema: z.object({ label: z.string().min(1) }),
    handler: (args) => safe(async () => {
      const articles = (await listNews({ limit: 100 })).items;
      return {
        label: args.label,
        trends: computeTrends(articles).filter((trend) => trend.label.toLowerCase().includes(args.label.toLowerCase())),
      };
    }),
  },
];
