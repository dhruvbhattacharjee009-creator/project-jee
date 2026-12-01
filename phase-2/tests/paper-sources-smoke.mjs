import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const registry = JSON.parse(readFileSync("data/paper-sources.json", "utf8"));
const library = readFileSync("papers.html", "utf8");
const explorer = readFileSync("index.html", "utf8");

assert.equal(registry.schemaVersion, 1);
assert.ok(Array.isArray(registry.papers));
assert.ok(Array.isArray(registry.discoveryQueue));
assert.equal(registry.papers.length, registry.counts.officialPaperLinks);
assert.equal(registry.papers.length, 21);
assert.equal(registry.papers.filter(p => p.exam === "JEE_MAIN" && p.year === 2025).length, 11);
assert.equal(registry.papers.filter(p => p.exam === "JEE_ADVANCED" && p.year >= 2021 && p.year <= 2025).length, 10);
assert.equal(registry.discoveryQueue.length, 4);
assert.equal(new Set(registry.papers.map(p => p.id)).size, registry.papers.length, "paper IDs must be unique");

for (const paper of registry.papers) {
  assert.ok(paper.id && paper.sourceTitle && paper.sourcePageUrl && paper.sourceUrl);
  assert.ok(paper.sourceUrl.startsWith("https://"), paper.id + " must use HTTPS");
  assert.ok(paper.sourcePageUrl.startsWith("https://"), paper.id + " must cite an HTTPS index");
  assert.equal(paper.paperVerification, "OFFICIAL_LINK_VERIFIED");
  assert.equal(paper.rights, "SOURCE_LINK_ONLY");
  assert.ok(["NOT_LINKED", "OFFICIAL_FINAL_KEY_LINKED"].includes(paper.answerKeyStatus));
  if (paper.answerKeyUrl) assert.ok(paper.answerKeyUrl.startsWith("https://"));
  assert.ok(["JEE_MAIN", "JEE_ADVANCED"].includes(paper.exam));
}
for (const pending of registry.discoveryQueue) {
  assert.equal(pending.status, "INDEX_ONLY_REQUIRES_PAPER_MATCH");
  assert.ok(pending.sourcePageUrl.startsWith("https://"));
}
assert.match(library, /data\/paper-sources\.json/);
assert.match(explorer, /href="\.\/papers\.html"/);
console.log("Official paper source registry and library smoke checks passed.");
