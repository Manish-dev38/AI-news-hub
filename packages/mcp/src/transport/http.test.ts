import { afterEach, describe, expect, it } from "vitest";
import { verifyBearer } from "../auth/index";
import { handleMcpRequest } from "./http";

afterEach(() => {
  delete process.env.MCP_AUTH_SECRET;
});

describe("MCP transport", () => {
  it("rejects a request without a bearer token", async () => {
    process.env.MCP_AUTH_SECRET = "secret";
    const response = await handleMcpRequest(new Request("http://localhost/mcp", { method: "POST", body: "{}" }));
    expect(response.status).toBe(401);
  });

  it("exposes an unauthenticated health check", async () => {
    const response = await handleMcpRequest(new Request("http://localhost/health"));
    expect(response.status).toBe(200);
    expect(((await response.json()) as { status: string }).status).toBe("ok");
  });

  it("returns a non-empty MCP initialize response for an authenticated request", async () => {
    process.env.MCP_AUTH_SECRET = "secret";
    const response = await handleMcpRequest(
      new Request("http://localhost/mcp", {
        method: "POST",
        headers: {
          authorization: "Bearer secret",
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1" } },
        }),
      }),
    );
    const text = await response.text();
    expect(response.status).toBe(200);
    expect(text).toContain("result");
  });

  it("verifies the configured bearer token", () => {
    process.env.MCP_AUTH_SECRET = "secret";
    expect(() => verifyBearer(new Request("http://localhost/mcp", { headers: { authorization: "Bearer secret" } }))).not.toThrow();
    expect(() => verifyBearer(new Request("http://localhost/mcp", { headers: { authorization: "Bearer wrong" } }))).toThrow();
  });
});
