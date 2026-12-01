export type ExamKind = "JEE_MAIN" | "JEE_ADVANCED";
export type Subject = "PHYSICS" | "CHEMISTRY" | "MATHEMATICS";
export type VerificationState = "DRAFT" | "NEEDS_REVIEW" | "VERIFIED" | "REJECTED";
export type ContentRights = "SOURCE_LINK_ONLY" | "PUBLIC_DOMAIN" | "LICENSED" | "PERMISSION_GRANTED";

export interface PyqRecord {
  id: string;
  exam: ExamKind;
  year: number;
  session: string;
  paper: string;
  questionNumber: string;
  subject: Subject;
  chapterId: string | null;
  chapterName: string | null;
  topicId: string | null;
  topicName: string | null;
  questionHash: string;
  sourceUrl: string;
  sourceTitle: string;
  sourceAccessedAt: string;
  answerKeyUrl: string | null;
  verification: VerificationState;
  rights: ContentRights;
}

export interface PyqFilters {
  exam?: ExamKind;
  year?: number;
  subject?: Subject;
  chapterId?: string;
  verification?: VerificationState;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const exams: readonly string[] = ["JEE_MAIN", "JEE_ADVANCED"];
const subjects: readonly string[] = ["PHYSICS", "CHEMISTRY", "MATHEMATICS"];
const states: readonly string[] = ["DRAFT", "NEEDS_REVIEW", "VERIFIED", "REJECTED"];
const rights: readonly string[] = ["SOURCE_LINK_ONLY", "PUBLIC_DOMAIN", "LICENSED", "PERMISSION_GRANTED"];

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

/** Runtime gate for imported JSON; TypeScript types alone cannot validate external data. */
export function validatePyqRecord(value: unknown): ValidationResult {
  const errors: string[] = [];
  if (!value || typeof value !== "object") return { valid: false, errors: ["Record must be an object."] };
  const q = value as Record<string, unknown>;

  for (const field of ["id", "session", "paper", "questionNumber", "sourceTitle"] as const) {
    if (typeof q[field] !== "string" || !q[field].trim()) errors.push(`Missing required field: ${field}.`);
  }
  if (typeof q.exam !== "string" || !exams.includes(q.exam)) errors.push("Invalid exam kind.");
  if (!Number.isInteger(q.year) || Number(q.year) < 2002 || Number(q.year) > 2100) errors.push("Invalid exam year.");
  if (typeof q.subject !== "string" || !subjects.includes(q.subject)) errors.push("Invalid subject.");
  if (typeof q.verification !== "string" || !states.includes(q.verification)) errors.push("Invalid verification state.");
  if (typeof q.rights !== "string" || !rights.includes(q.rights)) errors.push("Invalid content-rights value.");
  if (typeof q.questionHash !== "string" || !/^[0-9a-f]{64}$/.test(q.questionHash)) errors.push("Question hash must be 64 lowercase hexadecimal characters.");
  if (!isHttpsUrl(q.sourceUrl)) errors.push("Source URL must use HTTPS.");
  if (!isHttpsUrl(q.answerKeyUrl)) errors.push("Answer-key URL must use HTTPS.");
  if (typeof q.sourceAccessedAt !== "string" || !Number.isFinite(Date.parse(q.sourceAccessedAt))) errors.push("Source access date must be a valid date.");
  if (q.chapterId !== null && q.chapterId !== undefined && (typeof q.chapterId !== "string" || !q.chapterId.trim())) errors.push("Chapter ID must be a non-empty string or null.");
  if (q.chapterName !== null && q.chapterName !== undefined && (typeof q.chapterName !== "string" || !q.chapterName.trim())) errors.push("Chapter name must be a non-empty string or null.");
  if (q.topicId !== null && q.topicId !== undefined && (typeof q.topicId !== "string" || !q.topicId.trim())) errors.push("Topic ID must be a non-empty string or null.");
  if (q.topicName !== null && q.topicName !== undefined && (typeof q.topicName !== "string" || !q.topicName.trim())) errors.push("Topic name must be a non-empty string or null.");
  if (q.verification === "VERIFIED" && (!q.chapterId || !q.chapterName)) errors.push("Verified records require a chapter mapping.");
  return { valid: errors.length === 0, errors };
}

/** Public-facing lists default to verified records only. */
export function filterPyqs(
  records: readonly PyqRecord[],
  filters: PyqFilters = {},
): PyqRecord[] {
  return records.filter((record) => {
    const expectedVerification = filters.verification ?? "VERIFIED";
    if (record.verification !== expectedVerification) return false;
    if (filters.exam && record.exam !== filters.exam) return false;
    if (filters.year !== undefined && record.year !== filters.year) return false;
    if (filters.subject && record.subject !== filters.subject) return false;
    if (filters.chapterId && record.chapterId !== filters.chapterId) return false;
    return true;
  });
}
