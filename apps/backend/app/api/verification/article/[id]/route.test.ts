import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getVerification: vi.fn().mockResolvedValue(null),
  runVerification: vi.fn().mockResolvedValue({ articleId: "x", status: "insufficient_evidence" }),
}));

vi.mock("@ainewshub/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@ainewshub/core")>();
  return { ...actual, getVerificationReport: mocks.getVerification, runVerificationForArticle: mocks.runVerification };
});

import { GET, POST } from "./route";

const context = { params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }) };

describe("verification routes", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns 404 when no report exists", async () => {
    mocks.getVerification.mockResolvedValue(null);
    const response = await GET(new Request("http://localhost/api/verification/article/x"), context);
    expect(response.status).toBe(404);
  });

  it("starts verification without blocking on the LLM", async () => {
    const response = await POST(new Request("http://localhost/api/verification/article/x", { method: "POST" }), context);
    expect(response.status).toBe(202);
    expect(mocks.runVerification).toHaveBeenCalled();
  });
});
