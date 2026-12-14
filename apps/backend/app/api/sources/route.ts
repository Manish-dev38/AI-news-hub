import { sourcesRepo } from "@ainewshub/core";
import { SEED_SOURCES } from "@ainewshub/feeds";
import { handle, ok } from "../../../src/http";

export async function GET(): Promise<Response> {
  return handle(async () => {
    const stored = await sourcesRepo.list();
    return ok(
      stored.length ? stored : SEED_SOURCES.map((source) => ({ ...source, status: "inactive" as const })),
    );
  });
}
