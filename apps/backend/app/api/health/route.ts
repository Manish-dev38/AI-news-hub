import { ok } from "../../../src/http";

export async function GET(): Promise<Response> {
  return ok({
    status: "ok",
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    llmConfigured: Boolean(process.env.LLM_API_KEY),
    timestamp: new Date().toISOString(),
  });
}
