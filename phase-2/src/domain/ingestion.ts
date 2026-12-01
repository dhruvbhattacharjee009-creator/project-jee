export type AnswerKeyScope = "PAPER_SPECIFIC" | "SESSION_SHIFT_INDEX";
export type AnswerKeyStatus = "OFFICIAL_FINAL_KEY_LINK_VERIFIED" | "PENDING" | "REJECTED";
export type IntakeVerification = "DRAFT" | "NEEDS_REVIEW" | "VERIFIED" | "REJECTED";
export type MappingStatus = "UNMAPPED" | "CANDIDATE" | "REVIEWED";

export interface AnswerKeyDocument {
  id: string;
  exam: "JEE_MAIN" | "JEE_ADVANCED";
  year: number;
  session: string;
  paper: string;
  documentTitle: string;
  sourcePageUrl: string;
  sourceUrl: string;
  sourceAccessedAt: string;
  status: AnswerKeyStatus;
  matchingScope: AnswerKeyScope;
  notes: string;
}

export interface QuestionPaperReference {
  id: string;
  exam: "JEE_MAIN" | "JEE_ADVANCED";
  year: number;
  session: string;
  paper: string;
  paperVerification: "OFFICIAL_LINK_VERIFIED" | "PENDING" | "REJECTED";
}

export interface QuestionIntakeRecord {
  id: string;
  paperId: string;
  questionNumber: string;
  subject: "PHYSICS" | "CHEMISTRY" | "MATHEMATICS";
  section: string | null;
  sourcePage: number | null;
  answerKeyDocumentId: string;
  questionIdOrStableReference: string;
  chapterId: string | null;
  topicId: string | null;
  mappingStatus: MappingStatus;
  verification: IntakeVerification;
}

export interface IntakeValidation { valid: boolean; errors: string[]; }

function isHttps(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

/** Validates answer-key metadata without assuming that a session PDF matches every shift. */
export function validateAnswerKeyDocument(value: unknown): IntakeValidation {
  const errors: string[] = [];
  if (!value || typeof value !== "object") return { valid: false, errors: ["Answer-key document must be an object."] };
  const d = value as Record<string, unknown>;
  for (const field of ["id", "session", "paper", "documentTitle", "notes"] as const) {
    if (typeof d[field] !== "string" || !d[field].trim()) errors.push(`Missing required field: ${field}.`);
  }
  if (!["JEE_MAIN", "JEE_ADVANCED"].includes(String(d.exam))) errors.push("Invalid exam.");
  if (!Number.isInteger(d.year) || Number(d.year) < 2002 || Number(d.year) > 2100) errors.push("Invalid year.");
  if (!isHttps(d.sourceUrl) || !isHttps(d.sourcePageUrl)) errors.push("Answer-key URLs must use HTTPS.");
  if (!["PAPER_SPECIFIC", "SESSION_SHIFT_INDEX"].includes(String(d.matchingScope))) errors.push("Invalid matching scope.");
  if (!["OFFICIAL_FINAL_KEY_LINK_VERIFIED", "PENDING", "REJECTED"].includes(String(d.status))) errors.push("Invalid answer-key status.");
  if (typeof d.sourceAccessedAt !== "string" || !Number.isFinite(Date.parse(d.sourceAccessedAt))) errors.push("Invalid access date.");
  return { valid: errors.length === 0, errors };
}

/** A question must match a verified paper and a verified key for the same exam/year/session/paper. */
export function validateQuestionIntake(
  value: unknown,
  answerKeys: readonly AnswerKeyDocument[],
  papers: readonly QuestionPaperReference[]
): IntakeValidation {
  const errors: string[] = [];
  if (!value || typeof value !== "object") return { valid: false, errors: ["Question intake record must be an object."] };
  const q = value as Record<string, unknown>;
  for (const field of ["id", "paperId", "questionNumber", "answerKeyDocumentId", "questionIdOrStableReference"] as const) {
    if (typeof q[field] !== "string" || !q[field].trim()) errors.push(`Missing required field: ${field}.`);
  }
  if (!["PHYSICS", "CHEMISTRY", "MATHEMATICS"].includes(String(q.subject))) errors.push("Invalid subject.");
  if (![ "DRAFT", "NEEDS_REVIEW", "VERIFIED", "REJECTED" ].includes(String(q.verification))) errors.push("Invalid verification state.");
  if (!["UNMAPPED", "CANDIDATE", "REVIEWED"].includes(String(q.mappingStatus))) errors.push("Invalid mapping state.");
  const key = answerKeys.find(item => item.id === q.answerKeyDocumentId && item.status === "OFFICIAL_FINAL_KEY_LINK_VERIFIED");
  if (!key) errors.push("Question must reference a registered official final answer key.");
  const paper = papers.find(item => item.id === q.paperId && item.paperVerification === "OFFICIAL_LINK_VERIFIED");
  if (!paper) errors.push("Question must reference a registered official question paper.");
  if (key && paper && (
    key.exam !== paper.exam ||
    key.year !== paper.year ||
    key.session.trim().toLowerCase() !== paper.session.trim().toLowerCase() ||
    key.paper.trim().toLowerCase() !== paper.paper.trim().toLowerCase()
  )) errors.push("Answer key does not match the question paper's exam, year, session and paper.");
  if (q.section !== null && q.section !== undefined && (typeof q.section !== "string" || !q.section.trim())) errors.push("Section must be a non-empty string or null.");
  if (q.chapterId !== null && q.chapterId !== undefined && (typeof q.chapterId !== "string" || !q.chapterId.trim())) errors.push("Chapter ID must be a non-empty string or null.");
  if (q.topicId !== null && q.topicId !== undefined && (typeof q.topicId !== "string" || !q.topicId.trim())) errors.push("Topic ID must be a non-empty string or null.");
  if (q.verification === "VERIFIED" && (q.mappingStatus !== "REVIEWED" || typeof q.chapterId !== "string" || !q.chapterId.trim())) errors.push("Verified questions require a reviewed chapter mapping.");
  if (q.sourcePage !== null && q.sourcePage !== undefined && (!Number.isInteger(q.sourcePage) || Number(q.sourcePage) < 1)) errors.push("Source page must be a positive integer or null.");
  return { valid: errors.length === 0, errors };
}
