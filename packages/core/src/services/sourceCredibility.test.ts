import { describe, expect, it, vi } from "vitest";
import { assessSourceCredibility, overrideCredibility } from "./sourceCredibility";

function fakeDb() {
  const values = vi.fn().mockResolvedValue(undefined);
  return {
    values,
    db: {
      insert: vi.fn().mockReturnValue({ values }),
      select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockResolvedValue([]) }) }),
    } as never,
  };
}

describe("source credibility", () => {
  it("stays unverified when there is no supporting evidence", async () => {
    const { db } = fakeDb();
    const result = await assessSourceCredibility("00000000-0000-4000-8000-000000000002", db);
    expect(result.status).toBe("unverified");
    expect(result.score).toBeLessThan(50);
  });

  it("keeps feed-health and editorial credibility as separate records", async () => {
    const { db, values } = fakeDb();
    await assessSourceCredibility("00000000-0000-4000-8000-000000000002", db);
    const inserted = values.mock.calls[0]?.[0] as { kind?: string } | undefined;
    expect(inserted?.kind).toBe("editorial_credibility");
  });

  it("supports a manual override", async () => {
    const { db } = fakeDb();
    const result = await overrideCredibility("s1", "trusted", "verified by owner", db);
    expect(result.status).toBe("trusted");
    expect(result.manuallyOverridden).toBe(true);
  });
});
