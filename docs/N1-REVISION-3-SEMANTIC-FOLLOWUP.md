# Revision 3 semantic review — draft, 2026-12-31
## Evidence and results
Authenticated user-provided local catalog export (not committed): 7,855 unique items, 7,703 vocabulary including one stored alias, 7,702 stored-active vocabulary, 152 grammar, 120 orthographic noun/suru candidates. Of these, 87 already redirect in production. The following decisions use actual source meanings, not spelling alone.
- Consolidate 14 verified equivalent pairs: おどおど, ぐずぐず, のびのび, ふらふら, ぶらぶら, ぺこぺこ, ちやほや, うとうと, くよくよ, くらくら, ぞくぞく, そわそわ, わくわく, じめじめ. Source meanings overlap and the suru form adds no independent lexical headword. Original notes/examples/collocations clarify multi-sense uses; both IDs and both sets of source references are retained. Existing preferred-card logic is unchanged. ぞくぞく is the shiver sense, not 続々.
- 19 remaining candidates stay separately visible pending sense-level remediation, not blanket accepted duplicates. See review decisions below. 87 pre-existing redirects are unchanged; further review of their displayed sense completeness remains required.

| Pair | Keep separate in this draft because |
|---|---|
| 支持 | Endorsement vs physical support: represent both senses before consolidation. |
| 治癒 | Healing/recovery vs treatment; source wording conflates 治療. |
| 摩擦 | Physical rubbing vs social friction. |
| 始末 | Disposal/handling vs ending/result and frugality. |
| 作動 | Device operation vs misleading "act on" gloss; correct verb first. |
| オープン | Open/opening vs open-minded quality. |
| オーバー | Exceeding vs overcoat (distinct lexical sense). |
| マーク | Sign/mark vs marking/scoring/following. |
| タッチ | Physical touch vs involvement. |
| ヒット | Hit/success vs striking; suspect unrelated gloss. |
| チェンジ | Change vs small change. |
| ファイル | Filing object vs action of filing. |
| トレード | Trade vs player exchange; enrich register and sense scope. |
| リコール | Product recall vs removal/recall of a public official. |
| アンケート | Questionnaire vs conducting a survey; distinguish noun/action. |
| おろおろ | Verb gloss suggests dizziness rather than bewilderment; correct first. |
| はらはら | Worry/suspense vs falling/fluttering; retain both senses pending remediation. |
| ひやひや | Anxiety vs physical chill; source discrepancy requires correction. |
| セーブ | Restraint vs questionable scoring/marking gloss; correct with save senses. |

## Draft implementation and checks
- 14 additional redirect pairs (101 total) plus original English/VI usage, 28 bilingual collocations and 14 bilingual examples on canonical cards; preserve raw source and alias IDs. Source lineage is unioned in the displayed canonical entry for these 14.
- 8 ID/reading-bound meaning/usage corrections: 曲解, 出来高, 本社, 問屋, 社宅, 採否, 退社, しくじる. Each has 2 bilingual collocations and 1 original example; source record is retained. No correct-source overwrite at storage layer.
- Candidate search scanned all vocabulary glosses for relevant workplace terms. 71 candidate records not already listed were manually examined; 61 identifiers received curated domain labels (73 assignments). This was a targeted pass, not academic review of every remaining word.
- Actual-export catalog projection, not browser renderer test: 7,601 active vocabulary, 152 grammar, 101 redirects, 380 distinct tagged vocabulary (437 assignments), 9 available units, 62 distinct unit vocabulary IDs and 8 grammar IDs. 152/152 grammar have meaning, note and paired JP/VI example at catalog level. Vocabulary catalog overlay: 84 English glosses, 61 bilingual examples/collocations; direct fields only, excluding additional renderer supplements and memory. This is not an academic completion percentage.
- Tests: N1 topic tests and two new review tests 5/5 passed locally, using synthetic fixtures; actual-export count checks performed privately. No workbook, export, or source example text in commit. Whole-repository CI and actual detached-renderer audit pending.
- Open: full vocabulary semantic and deep content review, 19 pending pair corrections, 87 old pair completeness, all 152 grammar academic review and coverage in contextual practice, domain review beyond targeted candidates, reading and listening QA (source/transcript evidence), full regression/FSRS checks. No release acceptance. No merge/deploy.
