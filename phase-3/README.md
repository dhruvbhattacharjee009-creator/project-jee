# PROJECT JEE — Phase 3: Chapter Blueprints & Trend Analysis

Phase 3 builds evidence-backed chapter blueprints from the Phase 2 verified PYQ record contract.

## Current implementation

- Builds chapter-level distributions from VERIFIED records only.
- Filters by exam, subject and year range.
- Reports indexed question and distinct session denominators.
- Reports per-chapter question count, distinct session count, years covered and annual counts.
- Fills missing years with zero in an individual chapter's annual trend.
- Labels every report as descriptive statistics of the indexed verified corpus, never official exam weightage or a future-question prediction.
- Returns an explicit insufficient-data status when there are no verified records.

## Data integrity

The current Phase 2 PYQ catalog is empty by design. This means the engine is testable, but there are no real chapter trend results to publish yet. Test fixtures are synthetic and are used only in automated tests; they are not JEE paper data.

Phase 2 must still complete exact official paper/answer-key reconciliation, question-level import, deduplication, and reviewed chapter/topic mapping before any real blueprint can be released. Do not substitute sample data or estimates.

## Run

```bash
cd phase-3
npm install
npm test
npm run typecheck
```

The engine consumes the shared Phase 2 `PyqRecord` type and defaults to verified records via the Phase 2 domain filter.
