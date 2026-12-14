import { z } from "zod";
import { chat, getLLMProvider, listNews } from "@ainewshub/core";
import { authenticate } from "../../../../src/auth/bearer";
import { handle, ok } from "../../../../src/http";

const ChatSchema = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) })).min(1),
});

export async function POST(request: Request): Promise<Response> {
  return handle(async () => {
    const user = authenticate(request);
    const body = ChatSchema.parse(await request.json());
    const result = await chat(body.messages, user.id, {
      listArticles: async () => (await listNews({ limit: 30 })).items,
      llm: getLLMProvider("cheap"),
    });
    return ok(result);
  });
}
