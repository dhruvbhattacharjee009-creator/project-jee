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
