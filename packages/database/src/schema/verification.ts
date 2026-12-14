import {
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { articles } from "./articles";
import { sources } from "./sources";

export const sourceVerifications = pgTable(
  "source_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    score: integer("score"),
    status: text("status").notNull(),
    evidence: jsonb("evidence").$type<string[]>().notNull().default([]),
    explanation: text("explanation").notNull().default(""),
    confidence: real("confidence").notNull().default(0),
    provider: text("provider"),
    model: text("model"),
    manuallyOverridden: integer("manually_overridden").notNull().default(0),
    verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("source_verifications_source_idx").on(table.sourceId),
    index("source_verifications_status_idx").on(table.status),
  ],
);

export const claims = pgTable(
  "claims",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    originalText: text("original_text").notNull(),
    normalized: text("normalized").notNull(),
    category: text("category").notNull(),
    type: text("type").notNull().default("fact"),
    entities: jsonb("entities").$type<string[]>().notNull().default([]),
    numbersAndUnits: jsonb("numbers_and_units").$type<string[]>().notNull().default([]),
    dates: jsonb("dates").$type<string[]>().notNull().default([]),
    importance: real("importance").notNull().default(0),
    extractionConfidence: real("extraction_confidence").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("claims_article_idx").on(table.articleId)],
);

export const evidence = pgTable(
  "evidence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    claimId: uuid("claim_id").references(() => claims.id, { onDelete: "cascade" }),
    originalUrl: text("original_url").notNull(),
    canonicalUrl: text("canonical_url").notNull(),
    publisher: text("publisher"),
    documentTitle: text("document_title").notNull(),
    publicationDate: timestamp("publication_date", { withTimezone: true }),
    retrievedAt: timestamp("retrieved_at", { withTimezone: true }).notNull().defaultNow(),
    evidenceType: text("evidence_type").notNull(),
    relevantExcerpt: text("relevant_excerpt"),
    claimRelationship: text("claim_relationship"),
    relevanceScore: real("relevance_score").notNull().default(0),
    sourceIndependence: text("source_independence").notNull().default("unassessed"),
    tier: integer("tier").notNull().default(3),
    accessible: integer("accessible").notNull().default(1),
    fullText: text("full_text"),
  },
  (table) => [
    uniqueIndex("evidence_canonical_url_idx").on(table.canonicalUrl),
    index("evidence_claim_idx").on(table.claimId),
  ],
);

export const claimEvidence = pgTable(
  "claim_evidence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    claimId: uuid("claim_id")
      .notNull()
      .references(() => claims.id, { onDelete: "cascade" }),
    evidenceId: uuid("evidence_id")
      .notNull()
      .references(() => evidence.id, { onDelete: "cascade" }),
    relationship: text("relationship").notNull(),
    passage: text("passage"),
  },
  (table) => [uniqueIndex("claim_evidence_pair_idx").on(table.claimId, table.evidenceId)],
);

export const articleVerifications = pgTable(
  "article_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("unverified"),
    confidenceScore: integer("confidence_score").notNull().default(0),
    confidenceBreakdown: jsonb("confidence_breakdown").$type<Record<string, number>>().notNull().default({}),
    report: jsonb("report").$type<Record<string, unknown>>().notNull().default({}),
    explanation: text("explanation").notNull().default(""),
    limitations: jsonb("limitations").$type<string[]>().notNull().default([]),
    provider: text("provider"),
    model: text("model"),
    pipelineVersion: text("pipeline_version").notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("article_verifications_article_idx").on(table.articleId),
    index("article_verifications_status_idx").on(table.status),
  ],
);

export const verificationHistory = pgTable(
  "verification_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    articleId: uuid("article_id")
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    status: text("status").notNull(),
    confidenceScore: integer("confidence_score").notNull().default(0),
    report: jsonb("report").$type<Record<string, unknown>>().notNull().default({}),
    verifiedAt: timestamp("verified_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("verification_history_article_idx").on(table.articleId)],
);
