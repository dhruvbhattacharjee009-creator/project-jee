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
    if (filters.verification && record.verification !== filters.verification) return false;
    return true;
  });
}
