import { logsRepo } from "@ainewshub/core";
import type { Database } from "@ainewshub/database/client";

export async function acquireLock(name: string, holder: string, db?: Database): Promise<boolean> {
  return logsRepo.acquireLock(name, holder, db);
}

export async function releaseLock(name: string, db?: Database): Promise<void> {
  return logsRepo.releaseLock(name, db);
}
