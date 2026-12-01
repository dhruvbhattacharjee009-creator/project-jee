import { describe, expect, it } from "vitest";
import { validateAnswerKeyDocument, validateQuestionIntake, type AnswerKeyDocument } from "../src/domain/ingestion.js";

const key: AnswerKeyDocument = {
  id: "adv-2025-p1-key", exam: "JEE_ADVANCED", year: 2025, session: "Annual", paper: "Paper 1",
  documentTitle: "Official final key", sourcePageUrl: "https://jeeadv.ac.in/archive.html",
  sourceUrl: "https://jeeadv.ac.in/documents/p1_solutions_final.pdf", sourceAccessedAt: "2026-12-01",
  status: "OFFICIAL_FINAL_KEY_LINK_VERIFIED", matchingScope: "PAPER_SPECIFIC", notes: "Official source."
};
const intake = {
  id: "adv25p1-math-q1", paperId: "2025-advanced-paper-1", questionNumber: "1",
  subject: "MATHEMATICS", section: "Section 1", sourcePage: 1,
  answerKeyDocumentId: key.id, questionIdOrStableReference: "Paper 1 / Mathematics / Section 1 / Q1",
  chapterId: null, topicId: null, mappingStatus: "UNMAPPED", verification: "NEEDS_REVIEW"
};

describe("answer-key ingestion gates", () => {
  it("accepts an official HTTPS final-key reference", () => expect(validateAnswerKeyDocument(key)).toEqual({ valid: true, errors: [] }));
  it("rejects insecure or mismatched answer-key metadata", () => {
    const result = validateAnswerKeyDocument({ ...key, sourceUrl: "http://example.org/key" });
    expect(result.errors).toContain("Answer-key URLs must use HTTPS.");
  });
  it("accepts an unmapped question only in the review queue", () => {
    expect(validateQuestionIntake(intake, [key]).valid).toBe(true);
  });
  it("blocks VERIFIED questions without reviewed chapter mapping", () => {
    const result = validateQuestionIntake({ ...intake, verification: "VERIFIED" }, [key]);
    expect(result.errors).toContain("Verified questions require a reviewed chapter mapping.");
  });
  it("rejects a question referencing an unregistered key", () => {
    expect(validateQuestionIntake({ ...intake, answerKeyDocumentId: "missing" }, [key]).valid).toBe(false);
  });
});
