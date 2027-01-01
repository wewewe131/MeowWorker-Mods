import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const plugins = process.argv[2] === "--plugins";
const collection = plugins ? "plugins" : "mods";
const path = process.argv[plugins ? 3 : 2] ?? collection + ".json";
const data = readFileSync(path);
assert(data.length <= 2 * 1024 * 1024);
const { version, [collection]: entries, ...extra } = JSON.parse(data);
assert.equal(version, 1);
assert.deepEqual(extra, {});
assert(Array.isArray(entries) && entries.length <= 5000);
const repos = new Set();
const ids = new Set();
const key = plugins ? "pluginId" : "gameId";
function label(value, max = 256) {
  assert(typeof value === "string" && value.trim() && value.trim().length <= max && !/\p{C}/u.test(value.trim()));
}
function validateModFields({ name, author, icon, loader, dependencies, ...unknown }) {
  assert.deepEqual(unknown, {});
  if (name !== undefined) label(name);
  if (author !== undefined) label(author);
  if (icon !== undefined) assert.equal(icon, "icon.png");
  if (loader !== undefined) label(loader, 100);
  if (dependencies !== undefined) {
    assert(Array.isArray(dependencies) && dependencies.length <= 512);
    for (const dependency of dependencies) label(dependency);
  }
}
for (const { [key]: id, repository, summary, release, ...rest } of entries) {
  if (plugins) assert.deepEqual(rest, {});
  else validateModFields(rest);
  assert(typeof id === "string");
  if (plugins) {
    assert(id.length <= 64 && /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(id), "Invalid plugin ID");
    assert(!ids.has(id), "Duplicate plugin ID");
    ids.add(id);
  } else {
    assert(/^[a-z0-9][a-z0-9._-]{0,95}$/.test(id));
  }
  assert(
    typeof repository === "string" &&
      /^https:\/\/github\.com\/[a-z0-9][a-z0-9-]{0,38}\/(?!\.{1,2}$)[\w.-]{1,100}$/i.test(
        repository,
      ) &&
      !/\.git$/i.test(repository),
  );
  assert(!repos.has(repository.toLowerCase()), "Duplicate project");
  repos.add(repository.toLowerCase());
  assert(
    typeof summary === "string" &&
      summary.trim() &&
      summary.length <= 240 &&
      !/\p{C}/u.test(summary),
  );
  if (release === undefined) continue;
  const { tag, file, size, sha256, ...unknown } = release;
  assert.deepEqual(unknown, {});
  assert(typeof tag === "string" && /^[\w+-][\w.+-]{0,99}$/.test(tag));
  assert(
    typeof file === "string" &&
      /^[\w-][\w.+-]{0,190}\.(zip|jar|dll|tmod)$/i.test(file) &&
      !/^(con|prn|aux|nul|lpt\d|com\d)\./i.test(file),
  );
  if (plugins) assert(/\.zip$/i.test(file), "A plugin must be a ZIP package");
  assert(Number.isSafeInteger(size) && size > 0 && size <= 2147483648);
  assert(typeof sha256 === "string" && /^[a-f0-9]{64}$/.test(sha256));
}
console.log("Validated", collection, entries.length);
