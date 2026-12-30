# V4.06 runtime implementation — tested baseline, verification handoff

Verified runtime/test commit: e905a577b5bb1bbf81aa63a6b396eee17d612370 (2026-12-30).

## Implemented
Opt-in #adventure/v4 route; V3.1 routes and records retained. 34 episodes, 10 activities, 36 recognition/production pairs; four-stage navigation, original artwork references, branch adapter, revision-scoped record keys, draft persistence, reveal state, backup validation and sync merge integration. Existing curriculum enrollment actions retained; no automatic FSRS or XP awards added.

## Evidence
- Integration run 52687504583: 203 tests passed, zero failed; hosted-locked build passed.
- Browser run 52687504575: 80 routes and 49 artwork URL checks at each of 390 and 1280 px; actual browser reload passed for reveal, retry without credit, draft, stage and sample visibility.
- Backup serialization and local merge tested with fixtures; not a live remote sync test.
- Source and test commits read back from remote.

## V4.07 mandatory verification and remaining hardening
Runtime baseline accepted for technical verification, not release approval. Verify actual unlocked curriculum 36/36 and real account sync (explicitly deferred by user). Verify stable task identity: current answer keys are positional within a fixed revision, not independent task IDs; never reuse a revision for reordered tasks. Verify save failure recovery, concurrent navigation writes, conflict handling, full learning completion, all branch paths, artwork display and protected features. Correct any failures before release. No claim that route coverage proves every learning interaction. V4 remains opt-in, not a replacement for V3.1.

No Codex, merge, deployment or academic dataset changes.
