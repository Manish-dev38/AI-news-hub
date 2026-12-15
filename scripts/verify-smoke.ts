import { desc } from "drizzle-orm";
import { articles } from "@ainewshub/database";
import { getDb } from "@ainewshub/database/client";
import { runVerificationForArticle } from "@ainewshub/core";

async function main(): Promise<void> {
  const db = getDb();
  const rows = await db.select().from(articles).orderBy(desc(articles.publishedAt)).limit(1);
  if (!rows.length) throw new Error("No articles to verify");
  const report = await runVerificationForArticle(rows[0].id);
  console.log("article", rows[0].title);
  console.log("verification", {
    status: report.status,
    confidence: report.confidence.score,
    claims: report.claims.length,
    examined: report.evidence.examined.length,
    metadataOnly: report.evidence.metadataOnly.length,
    provider: report.provider,
    model: report.model,
    limitations: report.limitations,
  });
  console.log("first verdict", report.claims[0]?.verdict ?? "none");
}
void main();
