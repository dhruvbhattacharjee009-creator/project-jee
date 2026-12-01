import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const registry = JSON.parse(readFileSync(new URL("../data/paper-sources.json", import.meta.url), "utf8"));
const intake = JSON.parse(readFileSync(new URL("../data/question-intake.json", import.meta.url), "utf8"));
assert.equal(registry.answerKeyDocuments.length, 4);
assert.equal(registry.answerKeyDocuments.filter(x => x.status === "OFFICIAL_FINAL_KEY_LINK_VERIFIED").length, 2);
assert.equal(registry.answerKeyDocuments.filter(x => x.status === "PENDING").length, 2);
assert.equal(registry.papers.find(x => x.id === "2025-advanced-paper-1").answerKeyStatus, "NOT_LINKED");
assert.equal(registry.papers.find(x => x.id === "2025-advanced-paper-2").answerKeyStatus, "NOT_LINKED");
assert.equal(intake.questions.length, 0, "Question inventory must remain empty until individually reconciled.");
assert.equal(intake.reviewQueue.length, 0);
for (const key of registry.answerKeyDocuments) { assert.ok(key.sourceUrl.startsWith("https://")); assert.ok(key.sourcePageUrl.startsWith("https://")); }
console.log("Ingestion registry smoke checks passed.");
