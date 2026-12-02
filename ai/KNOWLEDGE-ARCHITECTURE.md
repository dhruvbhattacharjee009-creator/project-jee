# PROJECT JEE AI — Core-Subject Intelligence Plan

## Product target

Build a subject-aware JEE learning assistant that can explain, connect, practise and evaluate concepts across all three JEE core subjects:

- **Physics:** mechanics, thermal physics, waves and oscillations, electrostatics, current electricity, magnetism, electromagnetic induction and AC, optics, modern physics, and experimental/measurement concepts.
- **Chemistry:** physical, inorganic and organic chemistry, including numerical reasoning, periodic trends, bonding, coordination chemistry, reaction mechanisms, named transformations and stereochemistry.
- **Mathematics:** algebra, trigonometry, coordinate geometry, calculus, vectors and 3D geometry, probability, statistics and discrete/counting topics.

The exact topic inventory must be versioned against the official syllabus for the target exam year. Do not label a future syllabus as official before publication.

## Important architecture decision

The from-scratch language model is only one component. A small model trained from zero on a 4 GB Android phone will not independently acquire the breadth, precision or reasoning ability of a large modern tutor model. We will therefore build a **subject intelligence system**, not pretend that a tiny neural network alone knows all JEE.

The system will combine:

1. **From-scratch language model:** learns language patterns from permitted training text. No pretrained model weights in this track.
2. **Versioned concept graph:** subject → unit → chapter → concept → prerequisite → formula/method → common misconception.
3. **Reviewed knowledge cards:** concise explanations, definitions, derivations, assumptions, worked examples and links to permitted sources.
4. **Deterministic solvers and checkers:** numerical calculations, algebraic verification, unit/dimension checks, symbolic or rule-based checks where practical.
5. **Evidence retrieval:** fetch relevant reviewed cards and source references before composing an answer.
6. **JEE question metadata:** connect verified question IDs to chapter/topic/concept tags; do not copy protected question text into the training corpus without permission.
7. **Evaluation harness:** test each subject and concept separately, record accuracy and failure types, and block release when quality gates fail.

## Minimum capability checklist

For every concept card, the system should eventually support:

- Explain from beginner level to JEE depth.
- State prerequisites and connect related concepts.
- Explain formulas, symbols, units, assumptions and valid conditions.
- Show a stepwise solution to permitted practice questions.
- Identify common misconceptions and typical traps.
- Generate fresh, original practice questions with answer verification.
- Distinguish verified facts from model-generated reasoning.
- Admit uncertainty and request missing information instead of inventing a result.
- Link to the syllabus version and sources used.

## Subject-specific verification

- **Physics:** dimensional analysis, sign conventions, limiting cases, conservation laws and numerical consistency.
- **Chemistry:** balanced equations, stoichiometry, units, oxidation states, charge balance, stereochemical consistency and reaction-condition checks.
- **Mathematics:** domain restrictions, algebraic equivalence, extraneous-root checks, boundary cases and independent substitution/verification.

## Data and copyright rules

- Use original notes, openly licensed material, public-domain content or material with permission.
- Preserve source URL, author/publisher, licence/permission, syllabus version, retrieval date and reviewer.
- Do not assume that a publicly accessible JEE paper is licensed for bulk copying or model training.
- Keep official paper links and metadata separate from any licensed question text.
- Synthetic examples are for tests only and must never be presented as real PYQs.

## Release gates

A concept is not marked covered merely because a file exists. It needs:
- source and syllabus mapping,
- reviewed explanation,
- at least one worked example,
- misconception checks,
- independent answer validation,
- subject-specific evaluation cases,
- documented known limitations.

The product should display coverage and confidence per concept. A blank or unreviewed concept remains visibly incomplete; it must not be represented as mastered.

## Hardware reality

The current target is a 4 GB Android phone. Use it for small experiments, data inspection and bounded CPU training. Larger corpus preparation and full evaluation may need a computer or free hosted compute when available; free quotas are not guaranteed. Keep the code zero-cost and avoid requiring paid APIs.
