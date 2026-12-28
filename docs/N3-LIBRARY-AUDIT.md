# N3 Library Audit — Phase 03A

Run only on your own unlocked KITSUNE production workspace, in a browser supporting IndexedDB.databases and DecompressionStream (current desktop Chrome/Edge).

1. Open N3 and confirm vocabulary is visible. Open Nét Kanji and unlock its library if Kanji overlap is needed; wait for initialization.
2. Return to N3. Review the source in scripts/n3-library-audit.browser.js on this branch. Copy the entire script into the developer console of the KITSUNE tab and execute it. Do not paste unrelated scripts or bypass browser security warnings without understanding them.
3. The browser downloads n3-library-audit.json. Inspect it before sharing. Do not commit the report or any decrypted curriculum to GitHub.
4. Unavailable Dictionary/Kanji means not measured, never zero coverage.

The script reads IndexedDB using readonly transactions, fetches only the same-origin public course-reference index, and downloads aggregate counts and allowlisted curriculum IDs. It does not use storage.load (which may migrate data), upload anything, or read credentials. No Adventure changes.

Scope: stored N3 pack fields, source ID inventory, public dictionary reference identity, installed Kanji primary-character overlap. This is not runtime enrichment coverage, JMdict sense coverage, official JLPT Kanji coverage, or academic correctness. Missing fields are candidates for review, not automatically defects. Kanji related-character groups and pending provenance are not evaluated. A separate runtime enrichment audit is required before finalizing Phase 03A.

No real unlocked workspace has been executed by the author. Validate on a local workspace before relying on results.
