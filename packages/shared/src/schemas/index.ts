import { z } from "zod";
import {
  CREDIBILITY_STATUSES,
  SOURCE_STATUSES,
  VERDICTS,
  CLAIM_TYPES,
} from "../constants/index";

export const SourceStatusSchema = z.enum(SOURCE_STATUSES);
export const VerdictSchema = z.enum(VERDICTS);
export const CredibilityStatusSchema = z.enum(CREDIBILITY_STATUSES);
export const ClaimTypeSchema = z.enum(CLAIM_TYPES);

export const ArticleSchema = z.object({
  id: z.string().uuid(),
  sourceId: z.string().uuid(),
  title: z.string().min(1),
  originalUrl: z.string().url(),
  publishedAt: z.string().datetime(),
  canonicalUrl: z.string().url().nullable().optional(),
  normalizedUrl: z.string().url().nullable().optional(),
  fingerprint: z.string().nullable().optional(),
  author: z.string().nullable().optional(),
  excerpt: z.string().nullable().optional(),
  thumbnailUrl: z.string().url().nullable().optional(),
  language: z.string().nullable().optional(),
  createdAt: z.string().datetime().optional(),
});

export const SourceSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  url: z.string().url(),
  status: SourceStatusSchema,
  format: z.enum(["rss", "atom"]).nullable().optional(),
  lastAttemptedAt: z.string().datetime().nullable().optional(),
  lastSuccessfulAt: z.string().datetime().nullable().optional(),
  lastError: z.string().nullable().optional(),
  createdAt: z.string().datetime().optional(),
});

export const ClaimSchema = z.object({
  id: z.string().uuid(),
  articleId: z.string().uuid(),
  originalText: z.string().min(1),
  normalized: z.string().min(1),
  category: z.string().min(1),
  type: ClaimTypeSchema,
  entities: z.array(z.string()),
  numbersAndUnits: z.array(z.string()),
  dates: z.array(z.string()),
  importance: z.number().min(0).max(1),
  extractionConfidence: z.number().min(0).max(1),
});

export const PaginationSchema = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ArticleInput = z.infer<typeof ArticleSchema>;
export type SourceInput = z.infer<typeof SourceSchema>;
export type ClaimInput = z.infer<typeof ClaimSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;
