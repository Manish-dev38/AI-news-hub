import { afterEach, describe, expect, it } from "vitest";
import { authenticate } from "./bearer";

afterEach(() => {
  delete process.env.MCP_AUTH_SECRET;
});

describe("bearer authentication", () => {
  it("rejects a request without a token", () => {
    process.env.MCP_AUTH_SECRET = "secret";
    expect(() => authenticate(new Request("http://localhost/api/bookmarks"))).toThrow(/authentication/i);
  });

  it("rejects a wrong token", () => {
    process.env.MCP_AUTH_SECRET = "secret";
    const request = new Request("http://localhost/api/bookmarks", {
      headers: { Authorization: "Bearer wrong" },
    });
    expect(() => authenticate(request)).toThrow(/authentication/i);
  });

  it("maps a valid token to the single seeded user", () => {
    process.env.MCP_AUTH_SECRET = "secret";
    const request = new Request("http://localhost/api/bookmarks", {
      headers: { Authorization: "Bearer secret" },
    });
    expect(authenticate(request).id).toBeTruthy();
  });

  it("refuses to authenticate when no secret is configured", () => {
    expect(() => authenticate(new Request("http://localhost/api/bookmarks", {
      headers: { Authorization: "Bearer anything" },
    }))).toThrow(/not configured/i);
  });
});
