import { writeFileSync } from "node:fs";
import { SEED_SOURCES, verifySource } from "@ainewshub/feeds";

async function main(): Promise<void> {
  const results = [];
  for (const source of SEED_SOURCES) {
    const result = await verifySource(source, (url) =>
      fetch(url, {
        redirect: "follow",
        headers: { "user-agent": "AI-News-Hub/1.0 (+https://github.com/Manish-dev38/AI-news-hub)" },
        signal: AbortSignal.timeout(15_000),
      }),
    );
    results.push({ source: source.name, url: source.url, ...result });
    console.log(`${source.name}: ${result.status} — ${result.reason}`);
  }

  writeFileSync(
    "docs/source-health.json",
    `${JSON.stringify({ checkedAt: new Date().toISOString(), results }, null, 2)}\n`,
  );
}

void main();
