# N3 Adventure Learning — Academic & Pedagogical QA
Date: 2026-12-28 JST. Draft PR #52. Academic scope complete; production release remains gated on unlocked-catalog and browser QA.

## Principles
- Original supplementary lessons, not textbook transcriptions or official JLPT questions.
- Preserve five Worlds, ten series, 16 existing episode IDs, 10 activity IDs, 43 artwork assets, existing story continuity, four-stage UI, all 36 distinct learning targets and review/XP rules.
- Expand every existing passage, strengthen the evidence-based question, Japanese–Vietnamese translation and explanatory feedback. Keep the three options in their existing correct-answer index; keep task types/counts, stored answer indexes and writing field IDs unchanged.
- The revised passages are 161–198 Japanese characters (including punctuation), average 176 vs 82 previously. This is graded N3 supplementary micro-reading rather than a complete Dokkai exam bank.
- Use accurate Japanese and match explanations to the passage; distinguish observation, evidence, inference, hypothetical scenarios and fiction. No claim that fictional local shrine stories are real traditions. Science simulations are simplified and qualified.

## Episode review register
| Episode ID | Primary learning objective | Evidence / QA |
| --- | --- | --- |
| school-1 | Expectation vs observed evidence | はずだ, 突然; empty room and stopped sound; no premature supernatural claim. |
| school-2 | Real action vs appearance | ふりをする; characters actually notice the movement. |
| school-3 | Understand a request and unchanged state | 探してほしい, 言わないまま; identify requested action. |
| school-4 | Sequence and evidence-based decision | 上り始める, route map and safe alternative. |
| school-5 | Experience leading to discovery | 比べて初めて; match map marks and corridor numbers. |
| school-6 | Identify meaningful information | 生年月日, だらけ; distinguish birthday/date of birth. |
| school-7 | Integrate narrative clues | Identify the friend as central organizer, teacher as helper. |
| midnight-call-1 | Infer from inconsistent information | Claim of friendship vs missing name; privacy-conscious fictional scenario. |
| ancient-city-1 | Evidence vs hypothesis | Map differences plus archival record suggest possibility, not proof. |
| island-1 | Beginning, order, completion | 集め始める vs 作り上げる; completion of rescue marker. |
| mars-1 | Compare same quantities accurately | Lunar gravity (~1/6 Earth), fixed initial speed, simplified no-air model, mass unchanged; not Mars gravity. |
| moon-1 | Conditional reasoning, partial negation | Solar tides remain; local conditions vary; fictional disappearance scenario. |
| yokai-1 | Understand pretended action | Explicit fictional story, distinguish age and role. |
| customs-1 | Interpret main point | によって; avoid national stereotypes, adapt to relationship/situation. |
| time-travel-1 | Identify persistent state and contrast | 時計を持ったまま; fictional event, changed vs unchanged observations. |
| future-1 | Identify benefits vs risks | がち indicates tendency not certainty; future scenario. |

## Activity review register
| Activity ID | Main objective |
| --- | --- |
| mystery-file | Separate observed records from はずだ inference. |
| lunar-gravity | Explain approximate force-calibrated scale reading, mass vs weight; より compares like quantities. |
| escape-lock | Decode temporal order and produce てから. |
| grammar-diary | Contrast sequence and continuing state with まま. |
| world-mystery | Separate map evidence from missing population data and hypothesize with かもしれない. |
| what-if | Choose a hypothetical condition and explain an action/consequence. |
| yokai-guide | Distinguish 年上/目上 and construct a fictional profile (three existing fields). |
| future-news | Separate potential advantages and challenges; write headline/body (two existing fields). |
| fact-hypothesis | Distinguish observed fact, conditional prediction, false absolute claim. |
| story-sequence | Reconstruct causally connected seven-event plot and explain why the key mattered. |

## Language notes
- All 36 distinct labels have authored study notes: existing 14 Horror (7 vocabulary, 7 grammar) and 22 expansion (13 vocabulary, 9 grammar).
- Each vocabulary note now has at least two collocations; each grammar note at least two translated examples plus a question and explanation.
- Reviewed grammar form/meaning and distractors, notably てから, 前に, わけではない, 上げる vs 上がる, によって, がち, もし～たら and はずだ.
- Keep actual current catalog readings and source fields. Do not invent ID mappings or replace protected content.
- Original source catalog is encrypted. Academic authoring and fixture checks do not establish identity in the unlocked catalog. Use the companion N3-ADVENTURE-EXPANSION.json audit.

## Verification and release gate
Local isolated Node.js 24 test compared prior and revised data: all 26 IDs, targets, artwork keys, reading-answer indexes, task types/counts/expected answers and writing fields unchanged; completion check passed for every episode/activity; 36-target enrichment fixtures passed. Added regression test in test/n3-adventure.test.js. Full project CI and actual unlocked-catalog/browser verification must be checked against the latest PR head.

Existing interface still presents one primary reading question per episode plus the challenge and writing. Multi-question Dokkai passages and new episode series are separate scope rather than silently altering stored learning-progress contracts.

No merge or production deployment until user approval.
