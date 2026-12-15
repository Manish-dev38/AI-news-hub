import { getLLMProvider } from "@ainewshub/core";

async function main(): Promise<void> {
  const provider = getLLMProvider("claim");
  const result = await provider.generateText("Reply with the single word: pong");
  console.log("provider", provider.name, "model", provider.model, "available", result.available);
  console.log("text", result.text.slice(0, 120));
}
void main();
