import { z } from "zod";
import {
  getArticle,
  getClaim,
  getClaimEvidence,
  getSourceVerifications,
  getVerificationReport,
  getVerificationStatistics,
  runVerificationForArticle,
} from "@ainewshub/core";
import { failed, structured, type ToolDefinition } from "./shared";

const byId = z.object({ articleId: z.string().uuid() });

async function safe(handler: () => Promise<unknown>) {
  try {
    return structured(await handler());
  } catch (error) {
    return failed(error);
  }
}

export const verificationTools: ToolDefinition[] = [
  {
    name: "verify_article",
    description: "Run evidence-based verification for an article.",
    schema: byId,
    handler: (args) => safe(() => runVerificationForArticle(args.articleId)),
  },
  {
    name: "get_article_verification",
    description: "Get the current verification report for an article.",
    schema: byId,
    handler: (args) => safe(async () => (await getVerificationReport(args.articleId)) ?? { status: "pending" }),
  },
  {
    name: "get_claims",
    description: "Get extracted claims for an article.",
    schema: byId,
    handler: (args) => safe(async () => {
      const { claims } = await import("@ainewshub/database");
      const { getDb, } = await import("@ainewshub/database/client");
      const { eq } = await import("drizzle-orm");
      return getDb().select().from(claims).where(eq(claims.articleId, args.articleId));
    }),
  },
  {
    name: "get_claim_evidence",
    description: "Get evidence linked to one claim.",
    schema: z.object({ claimId: z.string().uuid() }),
    handler: (args) => safe(() => getClaimEvidence(args.claimId)),
  },
  {
    name: "search_evidence",
    description: "Search stored articles as potential evidence.",
    schema: z.object({ query: z.string().min(1), limit: z.coerce.number().int().min(1).max(50).default(10) }),
    handler: (args) => safe(async () => {
      const { searchNews } = await import("@ainewshub/core");
      return (await searchNews({ query: args.query, limit: args.limit })).items;
    }),
  },
  {
    name: "get_source_credibility",
    description: "Get publisher credibility records (kept separate from article verification).",
    schema: z.object({ sourceId: z.string().uuid() }),
    handler: (args) => safe(() => getSourceVerifications(args.sourceId)),
  },
  {
    name: "verify_source",
    description: "Assess publisher credibility from verifiable observations only.",
    schema: z.object({ sourceId: z.string().uuid() }),
    handler: (args) => safe(async () => {
      const { assessSourceCredibility } = await import("@ainewshub/core");
      return assessSourceCredibility(args.sourceId);
    }),
  },
  {
    name: "get_unverified_news",
    description: "List articles whose verification is unverified or insufficient.",
    schema: z.object({ limit: z.coerce.number().int().min(1).max(100).default(20) }),
    handler: (args) => safe(async () => {
      const { articleVerifications } = await import("@ainewshub/database");
      const { getDb } = await import("@ainewshub/database/client");
      const { inArray } = await import("drizzle-orm");
      return getDb().select().from(articleVerifications).where(inArray(articleVerifications.status, ["unverified", "insufficient_evidence"])).limit(args.limit);
    }),
  },
  {
    name: "get_contradicted_news",
    description: "List articles with contradicted verification verdicts.",
    schema: z.object({ limit: z.coerce.number().int().min(1).max(100).default(20) }),
    handler: (args) => safe(async () => {
      const { articleVerifications } = await import("@ainewshub/database");
      const { getDb } = await import("@ainewshub/database/client");
      const { eq } = await import("drizzle-orm");
      return getDb().select().from(articleVerifications).where(eq(articleVerifications.status, "contradicted")).limit(args.limit);
    }),
  },
  {
    name: "get_verification_report",
    description: "Get the full verification report for an article.",
    schema: byId,
    handler: (args) => safe(async () => (await getVerificationReport(args.articleId)) ?? { status: "pending", articleId: args.articleId }),
  },
  {
    name: "get_verification_statistics",
    description: "Get counts of verification verdicts.",
    schema: z.object({}),
    handler: () => safe(() => getVerificationStatistics()),
  },
];
