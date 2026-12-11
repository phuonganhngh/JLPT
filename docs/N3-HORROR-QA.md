# N3 Horror integration QA

- Scope: the seven 学校の七不思議 episodes and 夜中の電話. The existing Adventure narrative, visual assets and other worlds were retained.
- All 14 learning points open the normal N3 Vocabulary or Grammar Detail. Eleven retain their existing hosted IDs. The protected source catalog lacks 突然, 音 and ～はずだ, so three clearly identified Kitsune original entries use the existing schema and are installed only with the unlocked hosted N3 pack. The original encrypted files are unchanged.
- The normal detail views use Hán Việt, memory cues, contrast notes, vocabulary maps, usage, Japanese/Vietnamese examples, and recognition and production drills. Review and XP use the existing engine. N3 labels are bilingual in the eight episode study flows.
- `npm test`: 48 passed. `npm run build -- --mode hosted-locked`: passed. Chromium verified 8 episodes and 14 details at 390 and 1440 px, vocabulary maps, both grammar and vocabulary exercise dimensions, N3 enrollment, FSRS and persistence of schedule and XP after reload.
- The wider Chromium LXD regression checked 16 episodes and 10 activities, migration, locked material, review and reload at mobile width, and layout/navigation at 360, 768 and 1440 px. Existing N1/N2 entry points passed. The N3 map icon behavior from `470a803` was retained.
