# N1 Phase 02 — Academic Audit status (partial, 2026-12-31)

Scope: PR #60; evidence through e0d24e9. This is not a full academic certification.

## Verified evidence
- 119 distinct authored suru overlay keys match the 119 listed pair labels; 87 legacy + 32 Revision 3. All 238 IDs retained by synthetic regression. Integration run 52973214592 and browser run 52973214569 passed at 37f84b5.
- Audit V2 (838f637) distinguishes active and redirected vocabulary; exports structural candidate IDs, effective content presence, missing/unknown and remediation categories.
- Test 2201ff1 failed in integration run 52973566364 because importing the browser renderer pulled in Vite-specific import.meta.glob under Node. e0d24e9 defers these imports. New CI must be verified; no pass claimed here.
- The projected 7,583 active vocabulary and 152 grammar items are not independently observed on the unlocked catalog in this audit.

## Remediation and disposition
| Priority | Evidence / identifiers | Disposition |
|---|---|---|
| MUST FIX | test/n1-effective-audit.test.js; CI 52973566364 | Import fix committed; verify rerun |
| MUST REVIEW | v-n1pdf-b56a21dd666aea382ea7 / v-n1pdf-b060d1240bb0de14d9b9 (ファイル) | Synthetic regression passed at 37f84b5; retains folder and filing senses; verify real unlocked source records |
| SHOULD REVIEW | All active IDs in academicReviewPendingIds from V2 | Semantic accuracy, polysemy, appropriate usage, translations, collocations, source fidelity and examples remain unverified at catalog scale |
| OPTIONAL | optionalTopicReviewIds | Untagged alone is not an error |
| SETTLED | 119 overlay keys; synthetic ID retention and prior CI | Only the specified structural scope; not academic certification |

## Unlocked audit procedure
Use a local checkout of this PR branch, with the authorized N1 pack unlocked. Open the local app with ?n1-audit=1, open N1, then run await window.runN1EffectiveAudit() in developer console. Save n1-effective-audit.json. The export contains counts and opaque IDs, not protected vocabulary text or credentials. The production deployment is unchanged.

Use remediation.mustFixIds, shouldReviewIds, optionalTopicReviewIds, unknownRendererIds and academicReviewPendingIds to organize follow-up. Homophones are candidates, not duplicates by definition. Structural presence is not correctness. Academic review requires authorized access to actual content, not only the ID-only report. No comprehensive ID remediation list is fabricated here.

## Acceptance
Phase 02 remains OPEN until CI passes for current code, the unlocked audit has been run, inventory reconciled, and academic findings are verified against actual content. No merge, deployment, Codex, or changes to protected packs or study progress.
