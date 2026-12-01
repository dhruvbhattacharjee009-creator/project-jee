# PYQ ingestion and verification workflow

## Required metadata per paper

- Exam name, year, session, paper/shift
- Official paper/source URL and page locator
- Official answer-key URL and version/date
- Subject, chapter and topic mapping
- Stable question hash for duplicate detection
- Content reuse/redistribution rights
- Verification state, reviewer and review timestamp

## Pipeline

1. **Discover:** Prefer NTA and JEE Advanced official portals. Record the exact document URL, title, publication/update date and access date.
2. **Acquire:** Retain source references. OCR is an extraction aid only; never treat OCR output as verified.
3. **Normalize:** Standardize whitespace and math notation for hashing while retaining the source page reference.
4. **Deduplicate:** Compare hashes within the same paper and across papers; flag likely duplicates for review rather than silently merging.
5. **Map:** Assign subject/chapter/topic using the syllabus version applicable to that exam year.
6. **Answer-key mapping:** Store answer-key source and question/option mapping. Record objections or revised keys where available.
7. **Review:** A human reviewer checks the original paper image/PDF and answer key. Ambiguous items remain NEEDS_REVIEW.
8. **Publish:** Only VERIFIED records appear in public practice or analytics.

## Rights and attribution

A public download does not automatically mean unrestricted republication. When rights are unclear, store bibliographic metadata and a link to the source rather than copying the complete question or solution into the site. Record the rights basis for every text asset.

## Latest-five-years rule

At the time this preparation branch was created, select the five latest **completed** exam years after confirming that both the relevant Main and Advanced examination cycle and official documents are available. Do not assume that a calendar year is complete merely because a paper date has passed.


## Official paper source register (2021–2025)

The current official source index is stored in `data/paper-sources.json` and browsed through `papers.html`.

- 11 JEE Main 2025 Paper 1 PDF links are listed from the official NTA question-paper index.
- 10 JEE Advanced PDFs cover Paper 1 and Paper 2 for 2021–2025 from the official JEE Advanced archive.
- JEE Main 2021–2024 are present in the discovery queue as official archive indexes only. They are **not** counted as individually verified paper PDFs until each paper URL is matched.
- The status `OFFICIAL_LINK_VERIFIED` means the direct PDF link was listed by the exam authority's official index/archive. It does not certify question extraction, answer-key correctness, chapter tagging or reuse rights.
- Answer-key URLs are intentionally unlinked in this first source-index pass. Do not import question-level answer data until the final key for the same year/session/paper is matched.
- All records use `SOURCE_LINK_ONLY`; the site links to official publishers rather than republishing the PDF content.

Run `node tests/paper-sources-smoke.mjs` from `phase-2/` to validate source-record counts, uniqueness, HTTPS URLs and the discovery queue.


## Final answer-key registry and question intake (2025)

The paper-source registry contains official final answer-key references for JEE Main 2025 Session 1 and Session 2. The JEE Advanced 2025 Paper 1 and Paper 2 final-key references are currently PENDING: earlier URLs did not provide independently verified final-key documents. NTA Main answer keys are session/shift indexes: a reviewer must match the exact exam date, shift, question ID and correct option ID before importing a question-level answer.

Question-level records remain in `data/question-intake.json` and the queue is intentionally empty until paper/key reconciliation is performed. The intake contract stores only stable question identifiers, subject, section, source page, key reference and syllabus mapping metadata. It does not store copied question statements or full solution text. A record cannot be marked VERIFIED without a reviewed chapter mapping.
