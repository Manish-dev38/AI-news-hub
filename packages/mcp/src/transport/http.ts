import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { AppError } from "@ainewshub/core";
import { verifyBearer } from "../auth/index";
import { createMcpServer } from "../server";

export async function handleMcpRequest(request: Request): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (path === "/health") {
    return Response.json({
      status: "ok",
      authConfigured: Boolean(process.env.MCP_AUTH_SECRET),
      timestamp: new Date().toISOString(),
    });
  }
  if (path !== "/mcp" && path !== "/api/mcp") return new Response("Not found", { status: 404 });

  try {
    verifyBearer(request);
  } catch (error) {
    const status = error instanceof AppError ? error.status : 401;
    return Response.json({ error: "Unauthorized" }, { status });
  }

  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  const server = createMcpServer();
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}
