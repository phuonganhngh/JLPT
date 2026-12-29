# N3 Adventure V4.03A Fantasy validation

Editorial dataset for independent review. Verified against V3.1 and current main at `9753126b3e9c378bdc81d6423201967dcbb9e625`.

| Series | Episode | Status | Japanese characters | Sample writing sentences |
| --- | --- | --- | ---: | ---: |
| 時間旅行 | 帰省の日 | Upgraded | 193 | 2 |
| 時間旅行 | 過去からの手紙 | New | 234 | 3 |
| 時間旅行 | 未来への選択 | New | 318 | 4 |
| 未来世界 | 未来の生活 | Upgraded | 175 | 2 |
| 未来世界 | ロボットと人間 | New | 252 | 2 |
| 未来世界 | 理想の未来都市 | New | 328 | 4 |

All six episodes include Japanese passages and Vietnamese translations, three reading choices with feedback for each, exact textual evidence, a hint, a Japanese-dependent challenge, and independent writing with a sample and self-assessment criteria.

## Continuity and academic review

- In Time Travel, the diary and photo prompt the letter and newspaper investigation. The newspaper verifies the site's history, the letter records the shopkeeper's account, and the simulated intervention resolves what the watch shows without claiming the documented past changed. The final writing task asks learners to reason about a different hypothetical intervention.
- In Future World, the exercise appointment leads to the station incident. The posted exception makes human assistance relevant, and the final proposal generalizes that experience while retaining a distinct trial period and adjustment criterion. Fictional situations and hypothetical outcomes are labeled as such.
- Every target is an existing label used by V3.1 Adventure content and present in its resolver glossary. The two upgraded episodes retain their original target assignments. The protected curriculum was not reopened for this editorial pass, so there is no new live verification of underlying IDs or readings.

## Compatibility and checks

- A Node.js validation parsed the dataset and checked six unique episodes, exact evidence substrings, valid choices and answer indices, challenge shapes and keys, target membership, and reading and writing lengths.
- The comparison against runtime source confirmed the original passages, translations, comprehension questions and options, asset keys, and challenge answer contracts for `time-travel-1` (answer 1) and `future-1` (answer 0). The four new episodes have editorial IDs and no new artwork assignments.
- Upgraded writing prompts use new contexts. Runtime adoption must preserve existing drafts and completion records with the original prompts or a versioned writing task. This editorial change requires no migration.
- No runtime tests or build were run for this documentation-only change. Independent academic and editorial review remains pending.
