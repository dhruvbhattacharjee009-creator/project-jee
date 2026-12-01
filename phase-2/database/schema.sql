-- PROJECT JEE Phase 2 — PostgreSQL schema foundation
-- Apply only to a new Phase 2 database after review. Never run against Phase 1 storage.

CREATE TYPE exam_kind AS ENUM ('JEE_MAIN', 'JEE_ADVANCED');
CREATE TYPE subject_kind AS ENUM ('PHYSICS', 'CHEMISTRY', 'MATHEMATICS');
CREATE TYPE verification_state AS ENUM ('DRAFT', 'NEEDS_REVIEW', 'VERIFIED', 'REJECTED');
CREATE TYPE content_rights AS ENUM ('SOURCE_LINK_ONLY', 'PUBLIC_DOMAIN', 'LICENSED', 'PERMISSION_GRANTED');

CREATE TABLE exam_sessions (
  id BIGSERIAL PRIMARY KEY,
  exam exam_kind NOT NULL,
  exam_year SMALLINT NOT NULL CHECK (exam_year BETWEEN 2002 AND 2100),
  session_label TEXT NOT NULL,
  paper_label TEXT NOT NULL,
  official_source_url TEXT NOT NULL,
  source_title TEXT NOT NULL,
  source_accessed_at TIMESTAMPTZ NOT NULL,
  UNIQUE (exam, exam_year, session_label, paper_label)
);

CREATE TABLE chapters (
  id BIGSERIAL PRIMARY KEY,
  subject subject_kind NOT NULL,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  syllabus_version TEXT NOT NULL,
  official_syllabus_source_url TEXT NOT NULL,
  UNIQUE (subject, slug, syllabus_version),
  UNIQUE (id, subject)
);

CREATE TABLE topics (
  id BIGSERIAL PRIMARY KEY,
  chapter_id BIGINT NOT NULL REFERENCES chapters(id) ON DELETE RESTRICT,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  UNIQUE (chapter_id, slug),
  UNIQUE (id, chapter_id)
);

CREATE TABLE pyq_questions (
  id BIGSERIAL PRIMARY KEY,
  exam_session_id BIGINT NOT NULL REFERENCES exam_sessions(id) ON DELETE RESTRICT,
  question_number TEXT NOT NULL,
  subject subject_kind NOT NULL,
  chapter_id BIGINT,
  topic_id BIGINT,
  question_hash CHAR(64) NOT NULL,
  statement_text TEXT,
  answer_text TEXT,
  solution_text TEXT,
  rights content_rights NOT NULL DEFAULT 'SOURCE_LINK_ONLY',
  source_page INTEGER CHECK (source_page IS NULL OR source_page > 0),
  source_question_url TEXT,
  answer_key_source_url TEXT,
  verification verification_state NOT NULL DEFAULT 'DRAFT',
  verified_by TEXT,
  verified_at TIMESTAMPTZ,
  verification_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exam_session_id, question_number),
  UNIQUE (exam_session_id, question_hash),
  FOREIGN KEY (chapter_id, subject) REFERENCES chapters(id, subject) ON DELETE RESTRICT,
  FOREIGN KEY (topic_id, chapter_id) REFERENCES topics(id, chapter_id) ON DELETE RESTRICT,
  CHECK (topic_id IS NULL OR chapter_id IS NOT NULL),
  CHECK (question_hash ~ '^[0-9a-f]{64}
  CHECK ((verification <> 'VERIFIED') OR
    (chapter_id IS NOT NULL AND source_question_url IS NOT NULL
     AND answer_key_source_url IS NOT NULL AND verified_at IS NOT NULL
     AND verified_by IS NOT NULL))
);

CREATE INDEX pyq_questions_subject_idx ON pyq_questions(subject);
CREATE INDEX pyq_questions_chapter_idx ON pyq_questions(chapter_id);
CREATE INDEX pyq_questions_verification_idx ON pyq_questions(verification);
CREATE INDEX exam_sessions_year_idx ON exam_sessions(exam_year, exam);

-- Only this view is eligible for public analytics. Application queries should
-- still apply exam/year/session filters and display the indexed-corpus denominator.
CREATE VIEW verified_pyq_analytics AS
SELECT q.id, s.exam, s.exam_year, s.session_label, s.paper_label,
       q.subject, q.chapter_id, c.name AS chapter_name,
       q.topic_id, t.name AS topic_name
FROM pyq_questions q
JOIN exam_sessions s ON s.id = q.exam_session_id
JOIN chapters c ON c.id = q.chapter_id
LEFT JOIN topics t ON t.id = q.topic_id
WHERE q.verification = 'VERIFIED';
),
  CHECK ((verification <> 'VERIFIED') OR
    (chapter_id IS NOT NULL AND source_question_url IS NOT NULL
     AND answer_key_source_url IS NOT NULL AND verified_at IS NOT NULL
     AND verified_by IS NOT NULL))
);

CREATE INDEX pyq_questions_subject_idx ON pyq_questions(subject);
CREATE INDEX pyq_questions_chapter_idx ON pyq_questions(chapter_id);
CREATE INDEX pyq_questions_verification_idx ON pyq_questions(verification);
CREATE INDEX exam_sessions_year_idx ON exam_sessions(exam_year, exam);

-- Only this view is eligible for public analytics. Application queries should
-- still apply exam/year/session filters and display the indexed-corpus denominator.
CREATE VIEW verified_pyq_analytics AS
SELECT q.id, s.exam, s.exam_year, s.session_label, s.paper_label,
       q.subject, q.chapter_id, c.name AS chapter_name,
       q.topic_id, t.name AS topic_name
FROM pyq_questions q
JOIN exam_sessions s ON s.id = q.exam_session_id
JOIN chapters c ON c.id = q.chapter_id
LEFT JOIN topics t ON t.id = q.topic_id
WHERE q.verification = 'VERIFIED';
