import { eq } from "drizzle-orm";
import {
  articleVerifications,
  claimEvidence,
  claims,
  evidence,
  sourceVerifications,
  verificationHistory,
} from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";
import type { VerificationReport } from "@ainewshub/shared";

export const verificationRepo = {
  async save(report: VerificationReport, db: Database = getDb()): Promise<void> {
    await db.transaction(async (tx) => {
      await tx
        .insert(articleVerifications)
        .values({
          articleId: report.articleId,
          status: report.status,
          confidenceScore: report.confidence.score,
          confidenceBreakdown: report.confidence.breakdown,
          report: report as unknown as Record<string, unknown>,
          explanation: report.explanation,
          limitations: report.limitations,
          provider: report.provider,
          model: report.model,
          pipelineVersion: report.pipelineVersion,
        })
        .onConflictDoUpdate({
          target: articleVerifications.articleId,
          set: {
            status: report.status,
            confidenceScore: report.confidence.score,
            confidenceBreakdown: report.confidence.breakdown,
            report: report as unknown as Record<string, unknown>,
            verifiedAt: new Date(),
          },
        });
      await tx.insert(verificationHistory).values({
        articleId: report.articleId,
        status: report.status,
        confidenceScore: report.confidence.score,
        report: report as unknown as Record<string, unknown>,
      });
    });
  },

  async get(articleId: string, db: Database = getDb()) {
    const rows = await db
      .select()
      .from(articleVerifications)
      .where(eq(articleVerifications.articleId, articleId))
      .limit(1);
    return rows[0] ?? null;
  },

  async history(articleId: string, db: Database = getDb()) {
    return db.select().from(verificationHistory).where(eq(verificationHistory.articleId, articleId));
  },

  async claims(articleId: string, db: Database = getDb()) {
    return db.select().from(claims).where(eq(claims.articleId, articleId));
  },

  async claimEvidence(claimId: string, db: Database = getDb()) {
    return db
      .select({ evidence, relationship: claimEvidence.relationship })
      .from(claimEvidence)
      .innerJoin(evidence, eq(evidence.id, claimEvidence.evidenceId))
      .where(eq(claimEvidence.claimId, claimId));
  },

  async sourceVerifications(sourceId: string, db: Database = getDb()) {
    return db.select().from(sourceVerifications).where(eq(sourceVerifications.sourceId, sourceId));
  },
};
