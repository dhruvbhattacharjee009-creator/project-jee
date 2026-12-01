# Phase 2 preparation — JEE Intelligence

This branch contains the Phase 1 landing page integration and the Phase 2 PYQ Intelligence explorer and Paper Library. The integration is prepared on `phase-2-preparation`; it becomes part of the live site only after PR #1 is merged and GitHub Pages successfully deploys `main`.

## Included foundation

- Typed PYQ record and provenance contracts
- PostgreSQL schema with verification and content-rights controls
- Deterministic analytics over verified records only
- Unit tests for filtering and chapter-distribution calculations
- Explicit data-ingestion and release gates

## Phase 2 scope

1. Import official/public JEE Main and JEE Advanced paper metadata for the latest five completed exam years.
2. Map each question to exam, year/session, subject, chapter and topic.
3. Preserve source URL, source title, access date, answer-key reference and verification status.
4. Deduplicate records and require manual review for ambiguous OCR/classification.
5. Publish chapter distributions only from verified, eligible records.
6. Add a practice interface with filters, solutions and source attribution.

## Data integrity rules

- Unverified records are excluded from all published analytics.
- Missing values remain unknown; never fill them with guesses.
- Chapter share is labelled as the share of the **indexed verified dataset**, not official exam weightage.
- A question's presence in past papers is not a guarantee of future appearance.
- Do not republish protected paper/solution text unless its reuse is permitted. Store source links and metadata where redistribution rights are unclear.
- Keep API keys and database credentials out of browser code and Git.

## Run the domain tests

```bash
npm install
npm test
npm run typecheck
```

This is the domain/data foundation, not the finished Phase 2 product. The current interface is a static HTML/JavaScript experience backed by versioned JSON. A production ingestion worker, authenticated API and live PostgreSQL deployment remain future work and must be added only after the source data and hosting are validated.

## Question-level ingestion — current milestone

- JEE Main 2025 final answer-key documents are registered separately from question-paper PDFs.
- JEE Main 2025 answer-key PDFs are session/shift indexes; exact shift and question IDs must be reconciled.
- JEE Advanced 2025 final answer-key references remain pending until distinct official final-key documents are independently confirmed. Do not treat a question-paper PDF as an answer key.
- `data/question-intake.json` is intentionally empty until exact paper/key reconciliation and syllabus mapping are reviewed.
- `src/domain/ingestion.ts` enforces HTTPS provenance and blocks VERIFIED status without a reviewed chapter mapping.
- No full question text or answer-key tables are copied into the repository.
