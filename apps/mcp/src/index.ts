import { createServer } from "node:http";
import { handleMcpRequest } from "@ainewshub/mcp";

const port = Number(process.env.PORT ?? 3001);

createServer(async (request, response) => {
  try {
    const url = `http://${request.headers.host ?? "localhost"}${request.url ?? "/mcp"}`;
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(Buffer.from(chunk));
    const body = ["GET", "HEAD"].includes(request.method ?? "") ? undefined : Buffer.concat(chunks);
    const webRequest = new Request(url, {
      method: request.method,
      headers: request.headers as HeadersInit,
      body,
    });
    const webResponse = await handleMcpRequest(webRequest);
    response.writeHead(webResponse.status, Object.fromEntries(webResponse.headers));
    response.end(Buffer.from(await webResponse.arrayBuffer()));
  } catch (error) {
    response.writeHead(500, { "content-type": "application/json" });
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
  }
}).listen(port, () => {
  console.log(JSON.stringify({ message: "AI News Hub MCP server listening", port }));
});
