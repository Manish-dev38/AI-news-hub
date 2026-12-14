import { describe, expect, it, vi } from "vitest";
import { runCollectJob, withJobLock } from "./jobs";

const db = {} as never;

describe("scheduled jobs", () => {
  it("skips execution when another worker holds the lock", async () => {
    const acquire = vi.fn().mockResolvedValue(false);
    const release = vi.fn().mockResolvedValue(undefined);
    const work = vi.fn();
    expect(await withJobLock("collect", "worker-a", work, db, acquire, release)).toBe(false);
    expect(work).not.toHaveBeenCalled();
  });

  it("runs and releases the lock when acquired", async () => {
    const acquire = vi.fn().mockResolvedValue(true);
    const release = vi.fn().mockResolvedValue(undefined);
    const work = vi.fn().mockResolvedValue("done");
    expect(await withJobLock("collect", "worker-a", work, db, acquire, release)).toBe(true);
    expect(work).toHaveBeenCalled();
    expect(release).toHaveBeenCalled();
  });

  it("keeps collection failures isolated from the job result", async () => {
    const acquire = vi.fn().mockResolvedValue(true);
    const release = vi.fn().mockResolvedValue(undefined);
    const result = await runCollectJob(
      { ingest: async () => { throw new Error("feed down"); } },
      db,
      acquire,
      release,
    );
    expect(result.error).toMatch(/feed down/);
  });
});
