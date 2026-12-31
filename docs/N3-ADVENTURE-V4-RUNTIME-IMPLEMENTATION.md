# V4.06 runtime implementation — tested baseline, verification handoff

Verified runtime/test commit: e905a577b5bb1bbf81aa63a6b396eee17d612370 (2026-12-30).

## Implemented
Opt-in #adventure/v4 route; V3.1 routes and records retained. 34 episodes, 10 activities, 36 recognition/production pairs; four-stage navigation, original artwork references, branch adapter, revision-scoped record keys, draft persistence, reveal state, backup validation and sync merge integration. Existing curriculum enrollment actions retained; no automatic FSRS or XP awards added.

## Evidence
- Integration run 52687504583: 203 tests passed, zero failed; hosted-locked build passed.
- Browser run 52687504575: 80 routes and 49 artwork URL checks at each of 390 and 1280 px; actual browser reload passed for reveal, retry without credit, draft, stage and sample visibility.
- Backup serialization and local merge tested with fixtures; not a live remote sync test.
- Source and test commits read back from remote.

## Historical V4.07 verification handoff (superseded by acceptance update)
Runtime baseline accepted for technical verification, not release approval. Verify actual unlocked curriculum 36/36 and real account sync (explicitly deferred by user). Verify stable task identity: current answer keys are positional within a fixed revision, not independent task IDs; never reuse a revision for reordered tasks. Verify save failure recovery, concurrent navigation writes, conflict handling, full learning completion, all branch paths, artwork display and protected features. Correct any failures before release. No claim that route coverage proves every learning interaction. V4 remains opt-in, not a replacement for V3.1.

No Codex, merge, deployment or academic dataset changes.

## Historical V4.07 acceptance update — 2026-12-31 (superseded by closure below)
User approved removal of the Live Verification Tool, Windows launcher, export UI, dedicated tests and manuals. No manual user testing is required. Live Account Sync is optional, not a release gate.
Core technical evidence retained: integration 52882774700 and browser 52882774728 passed; stable task IDs, migration, save failure recovery, concurrent writes, 80/80 completion at both viewports, local persistence and sync compatibility fixtures. Actual remote sync remains unverified.
Remaining mandatory gate: verify actual curriculum 36/36 through existing GitHub evidence and V3.1 resolver equivalence; if insufficient, request explicit approval before minimal Codex verification. No guessed IDs or decrypted curriculum export. No merge or deployment authorized.

## V4.07 final closure — 2026-12-31
Status: CLOSED — user-approved conditional acceptance. V4.08 release approval pending.
Verified code baseline: 1fef78483627caaea736a6d353426a0ac8c05899. Integration 52886789277 and browser 52886789331 both SUCCESS after removal of live verification tooling. Browser logs confirm 80/80 completions at 390 and 1280 px and actual reload persistence, reveal/retry, draft, stage and sample visibility.
Curriculum equivalence: 36/36 labels, kinds and declared IDs match V3.1 target audit at 9753126b3e9c378bdc81d6423201967dcbb9e625. Encrypted curriculum, resolver, enrichment, loader, main context, model and storage blobs unchanged. V3.1 deployment 52430611473 succeeded. This is source equivalence, not actual unlocked mapping verification.
Actual unlocked curriculum: NOT VERIFIED / BLOCKED. The authorized minimal Codex attempt reported no access to unlocked curriculum at the requested commit; no mapping failures were established. The user explicitly accepted equivalence and passing CI instead of direct unlocked verification. Residual mapping uncertainty is accepted, not reported as PASS. Live Account Sync remains optional and unverified remotely; fixture compatibility retained.
No further Codex, manual user testing or new tools required. Academic and core runtime scope unchanged. V4.08 requires separate user authorization before merge or deployment; verify branch head, PR diff and CI, then merge/deploy only when approved and verify production. This documentation-only closure does not authorize release.
