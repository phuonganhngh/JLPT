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
