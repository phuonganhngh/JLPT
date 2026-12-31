# KITSUNE N1 — Original Requirements Completion
Status: draft, Revision 3 baseline; content work in progress. No production acceptance.

## Verified baseline (2026-12-31)
- Browser dashboard: 7,615 active vocabulary / 152 grammar.
- Local catalog: 7,702 non-replaced vocabulary; 87 known reviewed runtime suru redirects reconcile it to 7,615.
- Sources before runtime redirects: Tettei only 6,701; both Tettei and Riki 649; Riki only 352. Zero exact normalized spelling/reading duplicate groups and zero duplicate IDs.
- 33 additional noun/suru candidate pairs require lexical/semantic review, not automatic consolidation.
- 46 distinct vocabulary IDs tagged across nine domains (58 assignments); 25 distinct vocabulary and 7 grammar IDs used in four existing thematic units.
- Stored grammar: 24 missing notes, 5 missing bilingual examples, union 27 IDs. Stored counts are not effective rendered counts.
- Historical listening/reading evidence in PR #59 is not a current item-level re-audit.

## Phase 03.01 — grammar gap content (this branch)
- All 27 missing-component IDs matched to the supplied source workbook and audit.
- Author 27 Vietnamese usage notes, 27 English glosses, 30 original Japanese/Vietnamese contextual examples (business, HR, marketing, hospitality, general professional situations).
- Apply at N1 catalog/enrichment layer only. Retain the source pack, IDs, existing notes/examples, and prior learning progress; no source or storage mutation.
- Three unit tests exercise complete target coverage, preservation/idempotence, and non-target exclusion; local targeted workbook-ID check passed.
- Not yet live. Expected effective coverage of basic grammar notes plus bilingual examples is 152/152 after integration on Revision 3; verify actual render before acceptance.
- The ～のをいいことに target may overlap another construction in the source. Its ID is retained pending academic comparison, not automatically merged.
- Existing source example quality and family views must still be reviewed. Do not infer full academic completion from field presence.

## Remaining work and acceptance gates
1. Effective content audit: reconcile stored catalog with rendered vocabulary/grammar enrichment layer. Measure usable meaning, example, usage, collocation, comparison and practice separately, with explicit unavailable fields and denominator.
2. Semantic deduplication: examine all 33 candidates; record KEEP versus MERGE and rationale, no deletion of provenance or learning history. Review grammar overlap separately.
3. Vocabulary and grammar academic completion: define a complete card appropriate to word class and meaning; fill only missing or inaccurate content, retaining valid existing content. Verify original examples and translation alignment, not merely non-empty fields.
4. Topic classification: every active lexical item reviewed against the existing nine domains; general vocabulary remains available in a general/unassigned classification when domain fit is absent. Multi-tagging must not duplicate study IDs. Report per-domain and distinct coverage.
5. Integrated learning: all nine original domains receive coherent topic units with vocabulary, grammar, contextual practice and feedback; prioritize Marketing, Digital Marketing, HR, and Hospitality. Include general vocabulary in applicable situations without forced categorization. Report unique IDs and practice coverage.
6. Reading/listening: recheck current dataset, fill verified gaps, review needs_review audio; keep counts and source/answer linkage.
7. Academic QA and acceptance: verify content accuracy and integrated tasks, exercise answer/rationale consistency, and regression of learning state/FSRS, N2/N3 and existing content. No deployment before review and explicit release approval.

Do not call this a new scope or optional expansion: the thematic learning requirements are original. Do not publish source workbooks, unlocked curriculum, tokens, or study history. No main, production, ID, or progress changes without reviewed approval.

## Phase 02 / 03.02 / 04 / 05 — second implementation batch
- Public course-reference IDs match the 7,702 local stored-active vocabulary IDs exactly; applying existing 87 redirects yields 7,615 visible. This permits exact target resolution without exporting the unlocked curriculum text.
- Lexical review covers all 33 residual noun/suru pairs (20 conditional consolidation candidates, 13 held for sense-level disambiguation), documented in N1-SURU-SEMANTIC-REVIEW.md. No redirects added until actual source meanings and references can be compared; IDs and progress unchanged.
- Added 39 N1-only vocabulary supplements (English, bilingual collocation and a contextual example, no overwrite of source content), supporting the 40 target slots in five new lesson units.
- Expanded nine existing domain rules with reviewed exact spellings. Local reconstructed ID/reading and grammar-pattern fixture matched all 7,615 active words and 152 patterns; 319 distinct words tagged, 364 total assignments, 7,296 still untagged. This is a conservative curated first pass, NOT full academic classification. Each new selected spelling was present and had one reading in the verified reference catalog.
- Added five missing-domain units: digital marketing, labor-law language, social insurance, tax, and workplace mental health. All nine units resolve against the matching reference fixture: unique vocabulary 62, grammar 8. Existing four units retained. Original legal/tax/insurance scenarios are language exercises, not claims about eligibility or legal advice; no actual learner/patient data used.
- Added explicit local effective-renderer audit gated by `?n1-audit=1`, `runN1EffectiveAudit()` after opening N1 in an authorized test build. It exports counts, IDs and failures (distinguishes unknown), not curriculum text or learner progress. Not deployed; must run on an unlocked local test build before accepting final effective coverage.
- Local tests: test/n1-topic-content.test.js 3/3 pass with a minimal fixture and unused FSRS stubs. Full repository CI pending for this batch. Prior Phase 03.01 CI checks passed (runs 52909104961, 52909104956).
- Reading/listening audited from current branch static source: 32 N1 periods, 1,101 listening questions, 278 linked deep explanations and 823 without. All 823 have verified answer status; 381 have question text, 43 have a non-empty existing explanation field; timestamp status for these: 400 verified, 421 missing, 2 accepted limitations. Audio sections 100 verified, 60 needs_review. Reading files: 4 questions each in 2023-12, 2024-07, 2024-12, 2025-07 and 2025-12; 22 in 2026-07, 42 total. All have answer and analysis fields, not yet independently academically validated. No inferred answers, transcripts or fabricated audio.
- Outstanding: source-sense review and safe consolidation decisions, full effective audit, full lexical domain/usage content and 152 grammar integration targets, verified listening explanations/audio review, reading coverage and academic QA. This branch remains a draft; no release approval.

### Static authoring coverage check (not a renderer acceptance audit)
Using the 7,702 exact public reference IDs and spellings/readings (including published alternative spellings), existing 87 redirects, and the Revision 3 audit showing zero stored English, bilingual examples and collocations, load the actual vocabularyMemory, detailSupplements, journeys usage and curriculum modules. The N1-only draft overlay changes counts as follows (denominator 7,615): English 55 → 84; bilingual example 359 → 395; bilingual collocation 64 → 102; example + bilingual collocation 26 → 64; English + example + bilingual collocation 21 → 59; memory lookup matches 391 → 391. Counts represent field presence in static authoring modules (not full renderer output or semantic correctness); unknown runtime/source variants and any future changes require the actual effective audit. These show that the bulk of content completion remains outstanding.
