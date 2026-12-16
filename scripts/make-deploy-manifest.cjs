const { execFileSync } = require("node:child_process");
const { readFileSync, writeFileSync } = require("node:fs");
const { createHash } = require("node:crypto");

const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((path) => !path.startsWith(".superpowers/") && !path.startsWith("apps/mobile/assets/"));

const files = tracked.map((file) => {
  const buffer = readFileSync(file);
  return {
    file,
    data: buffer.toString("base64"),
    sha: createHash("sha1").update(buffer).digest("hex"),
    size: buffer.length,
  };
});

writeFileSync("deploy-manifest.json", JSON.stringify({ files }));
console.log("files", files.length);
