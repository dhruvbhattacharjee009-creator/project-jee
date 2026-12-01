import { filterPyqs, type PyqRecord, type PyqFilters } from "./pyq.js";

export interface ChapterDistribution {
  chapterId: string;
  chapterName: string;
  questionCount: number;
  indexedQuestionCount: number;
  observedSharePercent: number;
}

/**
 * Describes the distribution inside the indexed, verified corpus only.
 * This is not official exam weightage and must never be presented as such.
 */
export function getChapterDistribution(
  records: readonly PyqRecord[],
  filters: Omit<PyqFilters, "chapterId" | "verification"> = {},
): ChapterDistribution[] {
  // Never allow caller-supplied runtime properties to widen public analytics beyond VERIFIED.
  const eligible = filterPyqs(records, {
    ...(filters.exam !== undefined ? { exam: filters.exam } : {}),
    ...(filters.year !== undefined ? { year: filters.year } : {}),
    ...(filters.subject !== undefined ? { subject: filters.subject } : {}),
    verification: "VERIFIED",
  });
  const denominator = eligible.length;
  if (denominator === 0) return [];

  const counts = new Map<string, { name: string; count: number }>();
  for (const record of eligible) {
    if (!record.chapterId || !record.chapterName) continue;
    const current = counts.get(record.chapterId) ?? { name: record.chapterName, count: 0 };
    current.count += 1;
    counts.set(record.chapterId, current);
  }

  return [...counts.entries()]
    .map(([chapterId, value]) => ({
      chapterId,
      chapterName: value.name,
      questionCount: value.count,
      indexedQuestionCount: denominator,
      observedSharePercent: Number(((value.count / denominator) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.questionCount - a.questionCount || a.chapterName.localeCompare(b.chapterName));
}

/** Count verified appearances by distinct exam session, not raw duplicate rows. */
export function getSessionFrequency(records: readonly PyqRecord[]): number {
  const eligible = filterPyqs(records);
  return new Set(eligible.map((r) => [r.exam, r.year, r.session, r.paper].join("|"))).size;
}
