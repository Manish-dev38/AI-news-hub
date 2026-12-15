import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  runVerification: vi.fn().mockResolvedValue({ articleId: "x", status: "insufficient_evidence" }),
}));

vi.mock("@ainewshub/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@ainewshub/core")>();
  return { ...actual, runVerificationForArticle: mocks.runVerification };
});

import { POST } from "./route";

describe("documented verification run route", () => {
  it("accepts POST /api/verification/article/[id]/run", async () => {
    const response = await POST(new Request("http://localhost/run", { method: "POST" }), {
      params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }),
    });
    expect(response.status).toBe(202);
    expect(mocks.runVerification).toHaveBeenCalled();
  });
});
