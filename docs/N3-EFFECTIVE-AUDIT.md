# Effective N3 audit (Phase 03.2)
Revision 26 baseline: 886 vocabulary, 117 grammar, 1003 active IDs. Keep v1 for stored fields and public references (313/886 exact matches, not lookup coverage).

## Trial
Build this branch with npm ci and npm run build -- --mode hosted-locked. Serve the build on a trusted local HTTP origin; unlock N3 and Nét Kanji there using the normal UI. Do not transfer production IndexedDB or credentials to another origin. Alternatively, after explicit approval and CI, publish the diagnostic as an opt-in production feature. No automatic audit.
Open N3 with query ?n3-audit=1 before the hash. Run await runN3EffectiveAudit() in console. Download n3-effective-audit.json. Wait for dictionary shard downloads; network failures are reported separately. Do not upload decrypted packs or credentials.

## Scope
Detached detail renderer exercises five vocabulary tabs and grammar detail including family examples. Only aggregate presence and allowlisted missing IDs are exported. Inventory exclusions and errors must be checked before interpreting denominators. Presence is not academic QA.
Dictionary uses normal lookup with installed N1/N3 catalogs, public supplements and static same-origin JMdict shards. Course ID links and exact spelling/reading external senses are separate measures; unavailable results are not confirmed gaps. No query text is exported.
Kanji local index counts primary, related, non-pending and mention overlap. Protected catalog diagnostic decrypts locally using existing saved access, returns aggregate primary and group membership overlap only; no prompt or storage writes. This is vocabulary Han overlap, not an official N3 kanji list. Non-pending does not imply verified.
Confirmed fix: N3 grammar English detail falls back to existing grammar memory English; N1/N2 unchanged.

## Release gates
CI for latest commit, actual unlocked browser audit, review missing IDs, academic corrections, regression and production verification. Do not merge as completed Library release until gates pass. Adventure, IDs, FSRS and encrypted packs unchanged.

## Phase 03.3 technical checks

The meaning metric checks the Vietnamese gloss. Meaning support is measured separately, and production requires a rendered response control for a production or translation task. Grammar family examples are counted only for the selected form, with both languages in the same row. Failed render steps are reported by ID and stage without exception messages or curriculum text.

Audit assets resolve relative to the application page, including the GitHub Pages project directory. JMdict and supplement failures have separate counters. A supplement failure can coexist with successful external sense lookup. The Kanji local index requires an initialized local library. The protected catalog requires a separate authorized Nét Kanji unlock on the same origin.
