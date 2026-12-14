import { z } from "zod";
import { searchNews } from "@ainewshub/core";
import { PaginationSchema } from "@ainewshub/shared";
import { handle, ok } from "../../../../src/http";

const SearchSchema = PaginationSchema.extend({ q: z.string().min(1).max(200) });

export async function GET(request: Request): Promise<Response> {
  return handle(async () => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = SearchSchema.parse(params);
    return ok(await searchNews({ query: query.q, limit: query.limit }));
  });
}
