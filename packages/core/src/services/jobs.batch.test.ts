import { describe, expect, it, vi } from "vitest";
import { runDigestJob, runVerifyBatch } from "./jobs";

describe("scheduled job behavior", () => {
  it("verifies each pending article up to the batch size", async () => {
    const verify = vi.fn().mockResolvedValue(undefined);
    const listPending = vi.fn().mockResolvedValue([{ id: "a" }, { id: "b" }]);
    const result = await runVerifyBatch(2, { listPending, verify });
    expect(result.processed).toBe(2);
    expect(verify).toHaveBeenCalledWith("a");
    expect(verify).toHaveBeenCalledWith("b");
  });

  it("skips work when there are no pending articles", async () => {
    const verify = vi.fn();
    const result = await runVerifyBatch(10, { listPending: async () => [], verify });
    expect(result.processed).toBe(0);
    expect(verify).not.toHaveBeenCalled();
  });

  it("persists a generated digest", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const digest = { id: "d", date: "2026-12-15", headline: "briefing", sections: [], generatedAt: "2026-12-15T00:00:00.000Z" };
    const result = await runDigestJob({
      listArticles: async () => [],
      build: () => digest,
      save,
      llm: null,
    });
    expect(result.generated).toBe(true);
    expect(save).toHaveBeenCalledWith(digest);
  });
});
