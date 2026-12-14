import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  registerIntelligenceTools,
  registerLibraryTools,
  registerNewsTools,
  registerSourceTools,
  registerVerificationTools,
} from "./tools/index";

export function createMcpServer(): McpServer {
  const server = new McpServer({ name: "ai-news-hub", version: "0.1.0" });
  registerNewsTools(server);
  registerIntelligenceTools(server);
  registerLibraryTools(server);
  registerSourceTools(server);
  registerVerificationTools(server);
  return server;
}
