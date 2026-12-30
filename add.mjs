import assert from "node:assert/strict";
import { readFileSync, writeFileSync, renameSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [gameId, input, summary, name] = process.argv.slice(2);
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
    a.state === "uploaded" && /\.(zip|jar|dll|tmod)$/i.test(a.name) && (!name || a.name === name),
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
const data = JSON.parse(readFileSync("mods.json"));
data.mods = data.mods.filter((m) => m.repository.toLowerCase() !== repository.toLowerCase());
data.mods.push({ gameId, repository, summary, release });
data.mods.sort((a, b) => a.repository.localeCompare(b.repository));
writeFileSync("candidate.json", JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
try {
  execFileSync(process.execPath, ["validate.mjs", "candidate.json"], { stdio: "inherit" });
  renameSync("candidate.json", "mods.json");
} catch (error) {
  unlinkSync("candidate.json");
  throw error;
}
