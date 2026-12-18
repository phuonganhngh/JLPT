# KITSUNE N1 Exam Master Library

Use [index.json](index.json) to find a question set by exam period, section and Mondai. Paths in the index resolve relative to this directory. Start with [July 2026 短文](exams/2026-07/mondai-08.json) and the [answer key](exams/2026-07/answers.json) for Q45–Q48. Read the WebP paths in the passage and question records to inspect the corresponding source pages. PDF page numbers are one-based.

Each exam has separate Mondai JSON files for 文字・語彙, 文法 and 読解, plus five 聴解 files under its choukai directory. Existing Choukai fields are preserved, including source image references relative to the shard's image_base_path. The listening index maps question_id to the corresponding answer reference. An answer record retains the consolidated key and includes a reviewed value when documentary sources differ.

The [source catalog](sources.json) records PDF names and provenance. [validation.json](validation.json) records coverage, known exceptions and the review status. Source labels and page images are provided where layout affects interpretation.
