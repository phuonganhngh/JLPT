# N1 Exam Master Library V1.0

The [Master Index](index.json) covers 32 N1 exams from July 2010 through July 2026. Look up `exam_period`, then a section and its Japanese question type. Start with the top-level `priority` entry for July 2026 短文. The index stores the GitHub repository, immutable commit and relative path needed to fetch a dataset through an authenticated GitHub connection.

The exam payload is stored in the existing private N1-MD345 repository. The public JLPT index contains retrieval metadata only. The private index supplies the source PDF and one-based page citations, image refs, content statuses and an audit for source exceptions. The PDF originals stay in restricted source storage.

For Choukai, use the pinned JLPT lessons file in `choukai`, joining on `question_id`. The private per-session listening records keep the separate answer-key citation and flag disagreements for review. The library has no dependency on the KITSUNE UI or on the N2 data.

## Validation

- 3,303 unique question IDs across all 32 sessions.
- 800 vocabulary, 628 grammar, 774 reading and 1,101 references to existing listening questions.
- Four July 2026 短文 passages and questions visually checked against the exam. Answer values taken from the separate key.
- Every section index resolves to its dataset. The private report records the structural, answer-sheet and image-reference checks, and the review of six source exceptions. For a reviewed answer conflict, the private data records the raw consolidated key and the reviewed answer separately.
