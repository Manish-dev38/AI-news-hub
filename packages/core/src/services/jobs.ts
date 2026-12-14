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

export async function runVerifyBatch(batchSize = 20): Promise<{ processed: number }> {
  logger.info("verify_batch", { batchSize });
  return { processed: 0 };
}

export async function runDigestJob(): Promise<{ generated: boolean }> {
  logger.info("digest_job");
  return { generated: false };
}
