# Shared Dictionary V1.0 QA

Base revision: `6f1a7895ac6a41f1dde7bbcb3b297702d1c65667`. The pending N3 learning branch and interview flashcard branch were reviewed independently. Their code and assets are separate from this branch.

## Implementation and boundaries

- Dictionary lookup combines unlocked, installed N1/N3 vocabulary with English JMdict. It retains distinct homographs, normalizes Japanese readings, handles common inflections and tries exact lookup before phrase segmentation.
- N1/N3 Vocabulary Detail links preserve the requested term through the existing unlock forms. With a locked pack, dictionary results offer a level search link and verify the match after unlock.
- My Dictionary is available in the existing review area. It reuses the shared FSRS model and keeps N1 and N3 decks in separate keys in the existing IndexedDB workspace. The decks stay local to this browser and do not mutate the course reviews, XP or Kitsune House data.
- Credits / Licenses records JMdict attribution and CC BY-SA 4.0 terms. The pinned English input is [jmdict-simplified 3.6.2+20261208010459](https://github.com/scriptin/jmdict-simplified/releases/tag/3.6.2%2B20261208010459). Archive SHA-256: `e7c338cdec0beea69fc26d6274a41ad9db1a94719ad9b3285df9f2efd41419d0`. The conversion script indexes 219,426 entries in 256 compressed shards and retains sense and spelling restrictions. A lookup fetches only the manifest and needed shards. There is no lookup network request at startup.
- The public N1/N3 basic vocabulary projection is pending evidence of redistribution rights. The branch contains no public textbook projection. The existing encrypted static course files are still directly downloadable, and locally installed data can be read on that device. The client-side password guard provides no server-side authorization.

## Verification

- `npm test`: 51 passing. The new suite covers all 11 lookup cases, homograph separation, English gloss matching, unavailable JMdict data, stable detail routes, duplicate prevention, isolated decks and stale reviews.
- `npm run build -- --mode hosted-locked`: passed.
- Chromium desktop, 1440 × 900: verified real mouse selection, compact VI/EN popup, N1/N3 unlock and requested detail links, N3 wrong password, duplicate prevention, the same word in both decks, four rating buttons, a real Good rating and future due date, reload persistence, unchanged course/XP state, lazy shard fetches, sentence exclusion and existing N2 Reading.
- Chromium mobile emulation, 390 × 844: verified the native DOM selection event, dark styling, popup viewport fit and touch dismissal in N3 Adventure. Physical-device selection handles and screen-reader announcements were not tested.
