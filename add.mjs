import assert from "node:assert/strict";
import { readFileSync, writeFileSync, renameSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";

const plugins = process.argv[2] === "--plugin";
const [id, input, summary, name, metadataFile] = process.argv.slice(plugins ? 3 : 2);
const collection = plugins ? "plugins" : "mods";
const path = collection + ".json";
const extension = plugins ? /\.zip$/i : /\.(zip|jar|dll|tmod)$/i;
assert(typeof input === "string" && typeof summary === "string" && summary.trim());
assert(
  /^https:\/\/github\.com\/[a-z0-9][a-z0-9-]{0,38}\/(?!\.{1,2}$)[\w.-]{1,100}$/i.test(input) &&
    !/\.git$/i.test(input),
);
const slug = new URL(input).pathname;
const response = await fetch("https://api.github.com/repos" + slug + "/releases/latest", {
  headers: { "User-Agent": "MeowWorker-Mods", Accept: "application/vnd.github+json" },
  redirect: "error",
  signal: AbortSignal.timeout(15000),
});
assert(response.ok, "Cannot load the official release");
const result = await response.json();
assert(!result.draft && !result.prerelease);
const tag = result.tag_name;
const assets = result.assets.filter(
  (a) =>
    a.state === "uploaded" && extension.test(a.name) && (!name || a.name === name),
);
assert.equal(assets.length, 1, "Select one installation file by name");
const { name: file, digest, size, browser_download_url: url } = assets[0];
// GitHub canonicalizes the owner and repository, but tags and asset names are case-sensitive.
const download = decodeURIComponent(url);
const repository = download.slice(0, input.length);
assert.equal(repository.toLowerCase(), input.toLowerCase());
assert.equal(download, repository + "/releases/download/" + tag + "/" + file);
assert(/^sha256:[a-f0-9]{64}$/.test(digest));
const release = { tag, file, size, sha256: digest.slice(7) };
const data = JSON.parse(readFileSync(path));
const rows = data[collection];
const existing = rows.find((row) => row.repository.toLowerCase() === repository.toLowerCase());
if (existing) {
  if (plugins) assert.equal(existing.pluginId, id, "Review changes of plugin identity manually");
  rows.splice(rows.indexOf(existing), 1);
}
const identity = plugins ? { pluginId: id } : { gameId: id };
// A different release may need a different loader and dependencies.
const metadata = !plugins && metadataFile ? JSON.parse(readFileSync(metadataFile, "utf8")) : {};
assert(metadata && typeof metadata === "object" && !Array.isArray(metadata));
assert(Object.keys(metadata).every((key) => ["name", "author", "icon", "loader", "dependencies"].includes(key)));
const previous = existing?.release?.sha256 === release.sha256 && existing.release.tag === tag ? existing : {};
rows.push({ ...previous, ...identity, repository, summary: summary.trim(), release, ...metadata });
rows.sort((a, b) => a.repository.localeCompare(b.repository));
writeFileSync("candidate.json", JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
try {
  execFileSync(process.execPath, ["validate.mjs", ...(plugins ? ["--plugins"] : []), "candidate.json"], { stdio: "inherit" });
  renameSync("candidate.json", path);
} catch (error) {
  unlinkSync("candidate.json");
  throw error;
}
