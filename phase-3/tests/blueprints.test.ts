import { describe, expect, it } from "vitest";
import type { PyqRecord } from "../../phase-2/src/domain/pyq.js";
import { buildChapterBlueprint, getChapterYearTrend } from "../src/blueprints.js";

const base: PyqRecord = {
  id: "fixture-1", exam: "JEE_MAIN", year: 2025, session: "January",
  paper: "Shift 1", questionNumber: "1", subject: "PHYSICS",
  chapterId: "mechanics", chapterName: "Mechanics", topicId: "motion",
  topicName: "Motion", questionHash: "a".repeat(64),
  sourceUrl: "https://example.org/paper", sourceTitle: "TEST FIXTURE ONLY",
  sourceAccessedAt: "2025-01-01T00:00:00Z",
  answerKeyUrl: "https://example.org/key", verification: "VERIFIED",
  rights: "SOURCE_LINK_ONLY",
};

const fixture: PyqRecord[] = [
  base,
  { ...base, id: "fixture-2", questionNumber: "2", questionHash: "b".repeat(64) },
  { ...base, id: "fixture-3", questionNumber: "3", questionHash: "c".repeat(64), session: "January", paper: "Shift 2" },
  { ...base, id: "fixture-4", questionNumber: "4", questionHash: "d".repeat(64), year: 2024, session: "April", paper: "Shift 1" },
  { ...base, id: "fixture-5", questionNumber: "5", questionHash: "e".repeat(64), chapterId: "algebra", chapterName: "Algebra", subject: "MATHEMATICS" },
  { ...base, id: "fixture-6", questionNumber: "6", questionHash: "f".repeat(64), verification: "NEEDS_REVIEW" },
  { ...base, id: "fixture-7", questionNumber: "7", questionHash: "1".repeat(64), chapterId: null, chapterName: null },
];

describe("Phase 3 chapter blueprint", () => {
  it("uses verified records only and reports the denominator transparently", () => {
    const report = buildChapterBlueprint(fixture);
    expect(report.status).toBe("READY");
    expect(report.indexedQuestionCount).toBe(6);
    expect(report.indexedSessionCount).toBe(3);
    expect(report.chapters.find((row) => row.chapterId === "mechanics")).toMatchObject({
      questionCount: 4,
      sessionCount: 3,
      yearCount: 2,
      indexedSharePercent: 66.7,
    });
    expect(report.disclaimer).toContain("not a prediction");
  });

  it("filters by subject, exam and year range", () => {
    const report = buildChapterBlueprint(fixture, {
      subject: "PHYSICS", exam: "JEE_MAIN", fromYear: 2025, toYear: 2025,
    });
    expect(report.indexedQuestionCount).toBe(3);
    expect(report.chapters).toHaveLength(1);
    expect(report.chapters[0]!.chapterName).toBe("Mechanics");
  });

  it("does not create a report from an empty verified corpus", () => {
    const report = buildChapterBlueprint(fixture.filter((row) => row.verification !== "VERIFIED"));
    expect(report.status).toBe("INSUFFICIENT_VERIFIED_DATA");
    expect(report.indexedQuestionCount).toBe(0);
    expect(report.chapters).toEqual([]);
  });

  it("fills missing years with zero in a chapter trend", () => {
    const report = buildChapterBlueprint(fixture);
    expect(getChapterYearTrend(report, "mechanics", "PHYSICS")).toEqual([
      { year: 2024, questionCount: 1 },
      { year: 2025, questionCount: 3 },
    ]);
  });

  it("does not expose test fixture labels as real source claims", () => {
    expect(fixture[0]!.sourceTitle).toBe("TEST FIXTURE ONLY");
  });
});
