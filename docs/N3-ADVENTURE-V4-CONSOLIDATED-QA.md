# V4.05 consolidated academic QA

Status: conditional editorial acceptance; runtime and unlocked curriculum pending.

Reviewed six datasets, 34 episodes, 10 activities, 36 declared targets. Structural check: unique item IDs 44; exact evidence, reading answer bounds, option feedback counts, writing samples and task answer bounds passed before corrections. Original distribution 40 choice, 2 sort, 1 order, 1 multi. Revised distribution {"choice":35,"multi":2,"sort":5,"order":2}.

## Corrections
- time-travel-2 challenge: multi
- yokai-3 challenge: sort
- mars-2 challenge: order
- ancient-city-3 challenge: sort
- school-7 challenge: sort
- what-if: restore branching editorial contract
- future-3: missing numeric translation
- midnight-call-2: distinguish suspicion from verified identity
- future-news: remove reference to absent headline

## Remaining acceptance gates
- Actual unlocked curriculum resolver for all 36 targets; declaration counts are not actual grammatical production coverage. Require per-target human review of usage and explicit production requirements before final academic signoff.
- Runtime must normalize differing writing schemas, preserve V3.1 task IDs/answers/drafts, hide samples/feedback until submission and support branch extension. No browser verification performed.
- School passage lengths intentionally retained; no claim of official JLPT calibration. Distractors still often obvious; learner difficulty not empirically validated.
- Scientific principles reviewed for consistency (mass invariant, lunar/Mars gravity, solar tides, conditional models); no external source audit performed.
- No merge/deploy. No Codex.

Commits: f702ec782fb8ef60bc01d8aff14d410f81c81838, 882eb0054807e9d9efd8845b01c203d869da9c23, 052482be31b24ec039073351da842f95fdee3666, 136cd96c77651972580182f78260c841084f6093, c47a5350457074852db495285c7dd81ce2752823, ed49617800aaf5049b8842e9c97ca25a196859ef

## Post-correction remote validation

Evidence and task answer checks: PASS.

Lexical pattern screening (not semantic proof; inflections may be missed). Counts restricted to items declaring the target. Writing counts sample occurrence, not mandatory production.

| Target | Reading | Challenge material/options | Writing sample |
|---|---:|---:|---:|
| 突然 | 1 | 0 | 1 |
| 音 | 1 | 1 | 1 |
| 先輩 | 3 | 3 | 2 |
| 後輩 | 1 | 1 | 0 |
| 相手 | 4 | 3 | 3 |
| 友人 | 18 | 6 | 5 |
| 生年月日 | 1 | 1 | 1 |
| 故郷 | 3 | 2 | 2 |
| 重力 | 2 | 2 | 1 |
| 約 | 2 | 3 | 3 |
| 実験 | 3 | 2 | 2 |
| 月 | 3 | 3 | 0 |
| 海 | 2 | 2 | 0 |
| 太陽 | 3 | 1 | 0 |
| 年上 | 4 | 1 | 1 |
| 知り合い | 2 | 0 | 1 |
| 帰国 | 1 | 0 | 0 |
| 目上 | 2 | 1 | 0 |
| 帰省 | 1 | 0 | 0 |
| 生活 | 3 | 1 | 2 |
| ～はずだ | 1 | 1 | 2 |
| ～ふりをする | 5 | 1 | 5 |
| ～出す | 7 | 3 | 4 |
| ～たまま | 3 | 3 | 4 |
| ～始める | 9 | 2 | 2 |
| ～て初めて | 4 | 0 | 5 |
| ～だらけ | 1 | 2 | 2 |
| ～上げる | 2 | 1 | 1 |
| ～より | 4 | 2 | 3 |
| ～前に | 8 | 2 | 6 |
| もし～たら | 3 | 1 | 6 |
| ～てから | 9 | 3 | 9 |
| ～かもしれない | 2 | 0 | 4 |
| ～わけではない | 9 | 0 | 9 |
| ～がち | 1 | 1 | 2 |
| ～によって | 8 | 0 | 5 |

Zero writing sample matches: 後輩、月、海、太陽、帰国、目上、帰省. These require review for recognition versus production intent, not automatic addition to every prompt.

## V4.05 final editorial supplement

Editorial acceptance: CLOSED for content authoring, subject to runtime release gates below. The earlier conditional status is superseded for editorial scope only.

Academic contract: `N3-ADVENTURE-V4-ACADEMIC-CONTRACT.json` (commit 4a81f8d1e8ac6aa07845b7d17b93dc19fe3a4972). Adds 36 contextual recognition questions and 36 independent production prompts with required target, sample and self-check. All seven vocabulary gaps now have dedicated production tasks. No story edits. Normalized projection of 34 episodes and 10 activities; source blobs unchanged. Recognition is a basic contextual check, not empirical JLPT difficulty validation. Production is self-assessed, not evidence of mastery.

Remote structural checks:
- targetCount: PASS
- recognitionUnique: PASS
- productionUnique: PASS
- recognitionAnswer: PASS
- productionRequired: PASS
- episodeCount: PASS
- activityCount: PASS
- writingIds: PASS
- sourceIntegrity: PASS

Actual curriculum file inspected: encrypted version 1 envelope at public/n3-materials/v2/curriculum.json. Existing source notes and declared IDs inspected; actual unlocked resolution cannot be certified from ciphertext. Do not bypass encryption. Verify 36/36 via normal authorized browser unlock in V4.07, before release. No guessed IDs.

V4.06 must implement versioned storage, Japanese-first material, delayed answer/sample disclosure, normalized writing and branch adapters, preserve legacy completion and draft records, and avoid automatic FSRS/XP rewards for reveal. V4.07 must test these plus N1/N2, Library, Kanji, Companion, sync and production readiness. No Codex, merge or deploy in V4.05.
