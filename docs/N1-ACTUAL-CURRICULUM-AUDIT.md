# N1 actual unlocked curriculum & quality audit — baseline 01

Audit date: 2026-12-31 (JST). Source baseline: main `52ae6994f9cc89828cb3b50c67b31c087a3ac61e`. Audio tree: `94552cf1220abb610fb3d3ba375cd889b80412b7`.

## Evidence and acceptance boundary

Production was opened in an authorized browser session and unlocked through the ordinary N1 UI. Counts below were observed on the rendered interface, not inferred from the encrypted pack. No credential, decrypted pack, item-level private curriculum, progress, or personal data is recorded. The browser-only baseline confirms accessible inventory/counts, not comprehensive academic QA, and does not establish that every individual item or media file has been manually exercised.

| Actual production observation | Count |
|---|---:|
| Vocabulary (today dashboard) | 7,615 |
| Grammar (dashboard and grammar list) | 152 |
| Total (dashboard and default library result) | 7,767 |
| Available N1 thematic units (learn and practice) | 4/4 |
| Grammar family groups | 7 (including miscellaneous) |
| Grammar entries in miscellaneous family | 143/152 |
| Listening exam periods (selection UI) | 32 |
| Reading training questions (six exam selections) | 42 |

### Domain filter counts (production)

| Domain | Matching entries |
|---|---:|
| Business | 11 |
| Marketing | 5 |
| Digital marketing | 6 |
| HR | 10 |
| Labour law | 6 |
| Social insurance | 5 |
| Japan taxation | 6 |
| Mental health | 4 |
| Hospitality / tourism | 5 |
| Total assignments (overlaps allowed) | 58 |

The four available units are business response, marketing response, HR transfer, and local travel. They contain 28 vocabulary and 8 grammar target slots, including duplicates. All four were visible after unlocking. Five of the nine domain categories have no distinct dedicated unit. This is a coverage finding, not a decision to add a fixed number of units. Domain mapping is narrow and must be reviewed against existing vocabulary before editing; do not create duplicate IDs. Grammar family grouping has a large miscellaneous bucket and warrants a separate scope decision.

## Listening: public data inventory

Sources: `public/choukai/audio.json`, `public/choukai/lessons.json`, `public/choukai/alignment.json`, `src/choukai-explanations.json`, audio repository tree. All 160 catalogued N1 audio files exist and declared byte sizes match the tree. 1,101 question IDs have direct or grouped intervals (1,037 direct clips, 32 groups); no interval outside the matching declared duration was found. This is a metadata check, not an audio playback/source comparison.

| Section audio status | Count |
|---|---:|
| verified | 100 |
| needs_review | 60 |

The existing section notes classify the 60 cases as: introduction/instructions or example absent (47); pause/end boundary (6); uncertain year in spoken opening (5); duplicated/substituted cue (2). These are categories of existing notes, not new verification results. Do not reclassify as verified merely because file existence, size or intervals pass. Retain source limitation where unavoidable and distinguish section status from question timestamp status.

| Mondai | Questions | Deep explanations | Missing |
|---|---:|---:|---:|
| 1 | 184 | 46 | 138 |
| 2 | 209 | 55 | 154 |
| 3 | 181 | 49 | 132 |
| 4 | 411 | 101 | 310 |
| 5 | 116 | 27 | 89 |
| Total | 1,101 | 278 | 823 |

All 278 explanation IDs were unique and matched question IDs and answer keys. All have nonempty option analysis, key evidence, vocabulary, grammar and trap fields. This is structural consistency only; source accuracy, rationale, distractor quality and applicability need academic review. Do not mark the remaining 823 complete without source-backed content.

## Reading training: actual production exam selector

| Period | Questions |
|---|---:|
| 2026-07 | 22 (Q45–66) |
| 2025-12 | 4 (Q45–48) |
| 2025-07 | 4 (Q45–48) |
| 2024-12 | 4 (Q45–48) |
| 2024-07 | 4 (Q45–48) |
| 2023-12 | 4 (Q45–48) |

All six exam files contain 42 unique records with analysis.status complete; all six selectors were observed in production and loaded the listed question counts. Five periods in documented V1.0 scope remain absent: 2023-07, 2022-12, 2022-07, 2021-12, 2021-07. Five existing periods cover only the short-text section. Scope should follow source availability and the existing Framework V2.0/pedagogical architecture, not an invented question count.

Additional observed learner-facing issue: 2023-12 Q45 renders an internal editorial source note inline with the passage. The renderer currently renders all sourceNotes; notes also include important source limitations and authentic exam footnotes. Separate reviewer-only provenance from appropriate learner-facing qualifications without deleting provenance, modifying original text or hiding material uncertainties. There are similar internal note prefixes in other periods. Do not blindly filter all sourceNotes.

## Status and next release gates

- **Closed for inventory only:** actual unlocked N1 production aggregate counts and availability. Not academic acceptance.
- **Required:** retain all existing IDs, source provenance, protected pack/access boundary, N2/N3, and FSRS; distinguish actual inventory from content QA.
- **Recommended:** review the 60 audio exceptions against authorized original audio; document disposition and separate unavoidable source limitations from repairable defects.
- **Recommended:** expand deep listening explanation coverage in source-backed batches; verify answer alignment and academic quality.
- **Recommended:** fill the documented reading gaps with verified source evidence and existing framework; resolve learner-facing provenance display separately.
- **Recommended:** expand domain coverage and thematic lesson quality after mapping existing N1 vocabulary; no blanket relabeling or automatic curriculum expansion.
- **Optional, separate scope decision:** grammar family taxonomy refinement.

No production content, status, identifiers, or runtime behavior has been changed by this report. This is an audit baseline and not an approval to merge or release a content upgrade.
