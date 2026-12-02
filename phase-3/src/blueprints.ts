import { filterPyqs, type PyqRecord, type Subject, type ExamKind } from "../../phase-2/src/domain/pyq.js";

export interface BlueprintFilters {
  exam?: ExamKind;
  subject?: Subject;
  fromYear?: number;
  toYear?: number;
}

export interface ChapterBlueprintRow {
  chapterId: string;
  chapterName: string;
  subject: Subject;
  questionCount: number;
  sessionCount: number;
  yearCount: number;
  firstYear: number;
  latestYear: number;
  indexedSharePercent: number;
  yearlyQuestionCounts: Array<{ year: number; questionCount: number }>;
}

export interface BlueprintReport {
  status: "READY" | "INSUFFICIENT_VERIFIED_DATA";
  disclaimer: string;
  indexedQuestionCount: number;
  indexedSessionCount: number;
  yearsCovered: number[];
  chapters: ChapterBlueprintRow[];
}

const DISCLAIMER =
  "Descriptive statistics of the indexed, verified dataset only. Not official exam weightage and not a prediction or guarantee of future questions.";

function sessionKey(record: PyqRecord): string {
  return [record.exam, record.year, record.session, record.paper].join("|");
}

/**
 * Builds an evidence-backed chapter blueprint from VERIFIED records only.
 * All shares use the eligible verified-question denominator, including records
 * whose chapter has not been mapped; unmapped records are not silently dropped.
 */
export function buildChapterBlueprint(
  records: readonly PyqRecord[],
  filters: BlueprintFilters = {},
): BlueprintReport {
  const eligible = filterPyqs(records, {
    ...(filters.exam !== undefined ? { exam: filters.exam } : {}),
    ...(filters.subject !== undefined ? { subject: filters.subject } : {}),
  }).filter((record) =>
    (filters.fromYear === undefined || record.year >= filters.fromYear) &&
    (filters.toYear === undefined || record.year <= filters.toYear)
  );

  const denominator = eligible.length;
  const sessions = new Set(eligible.map(sessionKey));
  const years = [...new Set(eligible.map((record) => record.year))].sort((a, b) => a - b);
  const grouped = new Map<string, {
    name: string;
    subject: Subject;
    count: number;
    sessions: Set<string>;
    yearly: Map<number, number>;
  }>();

  for (const record of eligible) {
    if (!record.chapterId || !record.chapterName) continue;
    const key = record.subject + "|" + record.chapterId;
    const current = grouped.get(key) ?? {
      name: record.chapterName,
      subject: record.subject,
      count: 0,
      sessions: new Set<string>(),
      yearly: new Map<number, number>(),
    };
    current.count += 1;
    current.sessions.add(sessionKey(record));
    current.yearly.set(record.year, (current.yearly.get(record.year) ?? 0) + 1);
    grouped.set(key, current);
  }

  const chapters = [...grouped.entries()].map(([key, value]) => {
    const [subject, chapterId] = key.split("|") as [Subject, string];
    const yearlyQuestionCounts = [...value.yearly.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, questionCount]) => ({ year, questionCount }));
    return {
      chapterId,
      chapterName: value.name,
      subject,
      questionCount: value.count,
      sessionCount: value.sessions.size,
      yearCount: yearlyQuestionCounts.length,
      firstYear: yearlyQuestionCounts[0]!.year,
      latestYear: yearlyQuestionCounts[yearlyQuestionCounts.length - 1]!.year,
      indexedSharePercent: denominator === 0 ? 0 : Number(((value.count / denominator) * 100).toFixed(1)),
      yearlyQuestionCounts,
    };
  }).sort((a, b) =>
    b.sessionCount - a.sessionCount ||
    b.questionCount - a.questionCount ||
    a.chapterName.localeCompare(b.chapterName)
  );

  return {
    status: denominator > 0 ? "READY" : "INSUFFICIENT_VERIFIED_DATA",
    disclaimer: DISCLAIMER,
    indexedQuestionCount: denominator,
    indexedSessionCount: sessions.size,
    yearsCovered: years,
    chapters,
  };
}

/** Returns one chapter's observed annual counts; absent years are shown as zero. */
export function getChapterYearTrend(
  report: BlueprintReport,
  chapterId: string,
  subject: Subject,
): Array<{ year: number; questionCount: number }> {
  const chapter = report.chapters.find(
    (item) => item.chapterId === chapterId && item.subject === subject,
  );
  if (!chapter) return report.yearsCovered.map((year) => ({ year, questionCount: 0 }));
  const counts = new Map(chapter.yearlyQuestionCounts.map((item) => [item.year, item.questionCount]));
  return report.yearsCovered.map((year) => ({ year, questionCount: counts.get(year) ?? 0 }));
}
