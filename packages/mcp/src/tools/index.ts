import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { newsTools } from "./news";
import { intelligenceTools } from "./intelligence";
import { libraryTools } from "./library";
import { sourceTools } from "./sources";
import { verificationTools } from "./verification";
import type { ToolDefinition } from "./shared";

export { newsTools, intelligenceTools, libraryTools, sourceTools, verificationTools };
export * from "./shared";

function register(server: McpServer, tools: ToolDefinition[]): void {
  for (const tool of tools) {
    server.registerTool(tool.name, { description: tool.description, inputSchema: tool.schema }, tool.handler);
  }
}

export function registerNewsTools(server: McpServer): void {
  register(server, newsTools);
}

export function registerIntelligenceTools(server: McpServer): void {
  register(server, intelligenceTools);
}

export function registerLibraryTools(server: McpServer): void {
  register(server, libraryTools);
}

export function registerSourceTools(server: McpServer): void {
  register(server, sourceTools);
}

export function registerVerificationTools(server: McpServer): void {
  register(server, verificationTools);
}
