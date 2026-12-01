import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const dashboard = readFileSync("../index.html", "utf8");
const explorer = readFileSync("index.html", "utf8");
const catalogText = readFileSync("data/pyq-catalog.json", "utf8");
const catalog = JSON.parse(catalogText);

assert.match(dashboard, /window\.location\.href\s*=\s*["']phase-2\/index\.html["']/,
  "Dashboard PYQ navigation must open the Phase 2 explorer");
assert.match(explorer, /fetch\(["']\.\/data\/pyq-catalog\.json["']/,
  "PYQ explorer must load its local catalog");
assert.equal(catalog.schemaVersion, 1, "Catalog schema version must be supported");
assert.ok(Array.isArray(catalog.questions), "Catalog questions must be an array");
assert.equal(catalog.status, "EMPTY_UNTIL_VERIFIED_IMPORT",
  "An empty catalog must be explicitly marked as awaiting verified imports");
console.log("Site integration smoke checks passed.");
