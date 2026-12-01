# Phase 2 preparation — JEE Intelligence

This directory is an isolated preparation area. It is **not wired into the Phase 1 landing page** and is not deployed by GitHub Pages.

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

This is the domain/data foundation, not the finished Phase 2 product. The React interface, ingestion worker, authenticated API and live PostgreSQL deployment are deliberately not connected until the Phase 1 UI is cleared and the data sources/hosting are validated.
