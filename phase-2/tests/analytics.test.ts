import { describe, expect, it } from "vitest";
import { getChapterDistribution, getSessionFrequency } from "../src/domain/analytics.js";
import { filterPyqs, validatePyqRecord, type PyqRecord } from "../src/domain/pyq.js";

const base: PyqRecord = {
  id: "q1", exam: "JEE_MAIN", year: 2025, session: "January", paper: "Shift 1",
  questionNumber: "1", subject: "PHYSICS", chapterId: "mechanics",
  chapterName: "Mechanics", topicId: "laws", topicName: "Laws of Motion",
  questionHash: "a".repeat(64), sourceUrl: "https://example.org/paper",
  sourceTitle: "Source paper", sourceAccessedAt: "2025-01-25T00:00:00Z",
  answerKeyUrl: "https://example.org/key", verification: "VERIFIED",
  rights: "SOURCE_LINK_ONLY",
};

const records: PyqRecord[] = [
  base,
  { ...base, id: "q2", questionNumber: "2", questionHash: "b".repeat(64), chapterId: "algebra", chapterName: "Algebra" },
  { ...base, id: "q3", questionNumber: "3", questionHash: "c".repeat(64), verification: "NEEDS_REVIEW" },
  { ...base, id: "q4", questionNumber: "4", questionHash: "d".repeat(64), year: 2024, session: "April", paper: "Shift 2" },
];

describe("verified PYQ filtering", () => {
  it("excludes unverified records by default", () => {
    expect(filterPyqs(records)).toHaveLength(3);
  });
  it("can retrieve review-queue records when explicitly requested", () => {
    expect(filterPyqs(records, { verification: "NEEDS_REVIEW" })).toHaveLength(1);
  });
  it("applies exam, year, subject and chapter filters", () => {
    expect(filterPyqs(records, { year: 2025, subject: "PHYSICS", chapterId: "mechanics" })).toHaveLength(1);
  });
});

describe("chapter distribution", () => {
  it("uses only verified records and reports the indexed corpus denominator", () => {
    expect(getChapterDistribution(records)[0]).toMatchObject({
      chapterId: "mechanics", questionCount: 2, indexedQuestionCount: 3, observedSharePercent: 66.7,
    });
  });
  it("cannot include review records even if a runtime caller supplies a verification override", () => {
    const unsafeFilters = { verification: "NEEDS_REVIEW" } as unknown as { year?: number };
    expect(getChapterDistribution(records, unsafeFilters)).toHaveLength(2);
  });
  it("returns an empty result when no verified records match", () => {
    expect(getChapterDistribution(records, { year: 2030 })).toEqual([]);
  });
  it("counts distinct exam sessions", () => {
    expect(getSessionFrequency(records)).toBe(2);
  });
});

describe("import validation", () => {
  it("accepts a complete source-backed record", () => {
    expect(validatePyqRecord(base)).toEqual({ valid: true, errors: [] });
  });
  it("rejects insecure source URLs and malformed hashes", () => {
    const result = validatePyqRecord({ ...base, sourceUrl: "http://example.org/paper", questionHash: "bad" });
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Source URL must use HTTPS.");
    expect(result.errors).toContain("Question hash must be 64 lowercase hexadecimal characters.");
  });
  it("rejects verified records without chapter mapping", () => {
    const result = validatePyqRecord({ ...base, chapterId: null, chapterName: null });
    expect(result.errors).toContain("Verified records require a chapter mapping.");
  });
  it("rejects non-string enum values even when their string form is valid", () => {
    const result = validatePyqRecord({ ...base, exam: ["JEE_MAIN"], subject: ["PHYSICS"], verification: ["VERIFIED"], rights: ["SOURCE_LINK_ONLY"] });
    expect(result.valid).toBe(false);
  });
  it("rejects unknown or incomplete external data", () => {
    expect(validatePyqRecord(null).valid).toBe(false);
    expect(validatePyqRecord({ id: "x" }).valid).toBe(false);
  });
});
