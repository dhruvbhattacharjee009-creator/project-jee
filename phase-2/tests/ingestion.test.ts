import { describe, expect, it } from "vitest";
import { validateAnswerKeyDocument, validateQuestionIntake, type AnswerKeyDocument, type QuestionPaperReference } from "../src/domain/ingestion.js";

const key: AnswerKeyDocument = {
  id: "main-2025-jan-key", exam: "JEE_MAIN", year: 2025, session: "January", paper: "Paper 1 (B.E./B.Tech.)",
  documentTitle: "Official NTA final key", sourcePageUrl: "https://jeemain.nta.nic.in/documents/",
  sourceUrl: "https://nta.ac.in/Download/Notice/Notice_20250210115032.pdf", sourceAccessedAt: "2026-12-01",
  status: "OFFICIAL_FINAL_KEY_LINK_VERIFIED", matchingScope: "SESSION_SHIFT_INDEX", notes: "Official source."
};
const paper: QuestionPaperReference = {
  id: "2025-main-jan28-s1", exam: "JEE_MAIN", year: 2025, session: "January",
  paper: "Paper 1 (B.E./B.Tech.)", paperVerification: "OFFICIAL_LINK_VERIFIED"
};
const intake = {
  id: "main25-jan28s1-math-q1", paperId: paper.id, questionNumber: "1",
  subject: "MATHEMATICS", section: "Section 1", sourcePage: 1,
  answerKeyDocumentId: key.id, questionIdOrStableReference: "Jan 28 Shift 1 / Mathematics / Q1",
  chapterId: null, topicId: null, mappingStatus: "UNMAPPED", verification: "NEEDS_REVIEW"
};

describe("answer-key ingestion gates", () => {
  it("accepts an official HTTPS final-key reference", () => expect(validateAnswerKeyDocument(key)).toEqual({ valid: true, errors: [] }));
  it("rejects insecure answer-key metadata", () => {
    const result = validateAnswerKeyDocument({ ...key, sourceUrl: "http://example.invalid/key" });
    expect(result.errors).toContain("Answer-key URLs must use HTTPS.");
  });
  it("accepts an unmapped question only in the review queue", () => {
    expect(validateQuestionIntake(intake, [key], [paper]).valid).toBe(true);
  });
  it("blocks VERIFIED questions without reviewed chapter mapping", () => {
    const result = validateQuestionIntake({ ...intake, verification: "VERIFIED" }, [key], [paper]);
    expect(result.errors).toContain("Verified questions require a reviewed chapter mapping.");
  });
  it("rejects a question referencing an unregistered key", () => {
    expect(validateQuestionIntake({ ...intake, answerKeyDocumentId: "missing" }, [key], [paper]).valid).toBe(false);
  });
  it("rejects a key from a different session", () => {
    const otherSession = { ...key, session: "April" };
    expect(validateQuestionIntake(intake, [otherSession], [paper]).errors).toContain(
      "Answer key does not match the question paper's exam, year, session and paper."
    );
  });
  it("rejects a question without a verified paper record", () => {
    expect(validateQuestionIntake(intake, [key], []).errors).toContain(
      "Question must reference a registered official question paper."
    );
  });
});
