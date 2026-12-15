import { getDb, type Database } from "@ainewshub/database/client";
import { logsRepo } from "../repositories/logs";
import { logger } from "./logger";

type LockFn = (name: string, holder: string, db?: Database) => Promise<boolean>;
type ReleaseFn = (name: string, db?: Database) => Promise<void>;

export async function withJobLock(
  name: string,
  holder: string,
  work: () => Promise<unknown>,
  db: Database = getDb(),
  acquire: LockFn = logsRepo.acquireLock,
  release: ReleaseFn = logsRepo.releaseLock,
): Promise<boolean> {
  const acquired = await acquire(name, holder, db);
  if (!acquired) {
    logger.info("job_skipped", { name, reason: "lock held" });
    return false;
  }
  try {
    await work();
  } finally {
    await release(name, db);
  }
  return true;
}

export interface CollectDeps {
  ingest: () => Promise<unknown>;
}

export async function runCollectJob(
  deps: CollectDeps,
  db: Database = getDb(),
  acquire?: LockFn,
  release?: ReleaseFn,
): Promise<{ ok?: true; error?: string; skipped?: true }> {
  let result: { ok?: true; error?: string; skipped?: true } = { skipped: true };
  await withJobLock(
    "collect",
    `worker-${process.pid}`,
    async () => {
      try {
        await deps.ingest();
        result = { ok: true };
      } catch (error) {
        result = { error: error instanceof Error ? error.message : String(error) };
        logger.error("collect_job_failed", { error: result.error });
      }
    },
    db,
    acquire,
    release,
  );
  return result;
}

export interface VerifyBatchDeps {
  listPending: (limit: number) => Promise<{ id: string }[]>;
  verify: (articleId: string) => Promise<unknown>;
}

async function defaultVerifyDeps(db: Database): Promise<VerifyBatchDeps> {
  const { articles, articleVerifications } = await import("@ainewshub/database");
  const { eq, isNull } = await import("drizzle-orm");
  return {
    listPending: (limit) =>
      db
        .select({ id: articles.id })
        .from(articles)
        .leftJoin(articleVerifications, eq(articles.id, articleVerifications.articleId))
        .where(isNull(articleVerifications.id))
        .orderBy(articles.publishedAt)
        .limit(limit),
    verify: async (articleId) => {
      const { runVerificationForArticle } = await import("./verificationRunner");
      return runVerificationForArticle(articleId);
    },
  };
}

export async function runVerifyBatch(batchSize = 20, deps?: VerifyBatchDeps): Promise<{ processed: number }> {
  const resolved = deps ?? (await defaultVerifyDeps(getDb()));
  const pending = await resolved.listPending(batchSize);
  let processed = 0;
  for (const article of pending) {
    try {
      await resolved.verify(article.id);
      processed += 1;
    } catch (error) {
      logger.error("verify_batch_item_failed", { articleId: article.id, error: String(error) });
    }
  }
  logger.info("verify_batch", { batchSize, processed });
  return { processed };
}

export interface DigestJobDeps {
  listArticles: () => Promise<import("@ainewshub/shared").Article[]>;
  build: (articles: import("@ainewshub/shared").Article[], llm: import("./llm").LLMProvider | null) => import("@ainewshub/shared").DailyDigest;
  save: (digest: import("@ainewshub/shared").DailyDigest) => Promise<void>;
  llm: import("./llm").LLMProvider | null;
}

async function defaultDigestDeps(): Promise<DigestJobDeps> {
  const { buildDailyDigest } = await import("@ainewshub/intelligence");
  const { getLLMProvider } = await import("./llm");
  const { listNews } = await import("./news");
  const { dailyDigests } = await import("@ainewshub/database");
  const db = getDb();
  return {
    listArticles: async () => (await listNews({ limit: 100 }, db)).items,
    build: buildDailyDigest,
    save: async (digest) => {
      await db
        .insert(dailyDigests)
        .values({
          date: digest.date,
          headline: digest.headline,
          sections: digest.sections as unknown[],
        })
        .onConflictDoUpdate({ target: dailyDigests.date, set: { headline: digest.headline, sections: digest.sections as unknown[] } });
    },
    llm: getLLMProvider("digest"),
  };
}

export async function runDigestJob(deps?: DigestJobDeps): Promise<{ generated: boolean }> {
  const resolved = deps ?? (await defaultDigestDeps());
  const articles = await resolved.listArticles();
  const digest = resolved.build(articles, resolved.llm);
  await resolved.save(digest);
  logger.info("digest_job", { date: digest.date, sections: digest.sections.length });
  return { generated: true };
}
