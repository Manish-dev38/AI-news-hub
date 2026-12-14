import { eq } from "drizzle-orm";
import { articleVerifications, claims } from "@ainewshub/database";
import { getDb } from "@ainewshub/database/client";
import { verificationRepo } from "../repositories/verification";

export async function getClaim(id: string) {
  const db = getDb();
  const rows = await db.select().from(claims).where(eq(claims.id, id)).limit(1);
  return rows[0] ?? null;
}

export function getClaimEvidence(claimId: string) {
  return verificationRepo.claimEvidence(claimId);
}

export function getSourceVerifications(sourceId: string) {
  return verificationRepo.sourceVerifications(sourceId);
}

export async function getVerificationStatistics() {
  const db = getDb();
  const rows = await db.select({ status: articleVerifications.status }).from(articleVerifications);
  const byStatus: Record<string, number> = {};
  for (const row of rows) byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
  return { total: rows.length, byStatus };
}
