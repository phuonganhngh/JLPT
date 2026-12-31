# V4.03B Culture validation

Dataset commit: cb3665866187c7e33c823e5a96fc50db8653967e

- Six unique episodes, four new and two preserved source episodes.
- All evidence exact substrings; six answer ranges and feedback counts checked.
- Six versioned challenge extensions; two versioned writing extensions; original reading and writing fields preserved verbatim.
- Target labels present in n3-adventure-content.js; actual unlocked curriculum not checked.
- Fictional folklore and simulated documents explicitly identified. No real regional claims.
- Runtime rendering, migration, browser tests and learner outcomes not verified.
- No Fantasy or runtime edits; no merge/deploy requested.

Remote dataset readback matched generated JSON exactly.

## Independent editorial review — V4.03B.1

Corrected Markdown parsing leakage in reading hints, challenge hints and challenge options. 11 fields corrected; all reading passages, translations, answer indices, original tasks, writing and targets retained. Checked six episodes for exact evidence, valid answer indices, feedback counts, no embedded answer metadata in hints/options, and original episode field equality against production baseline. Editorial accepted; runtime integration and unlocked curriculum verification remain pending.

Dataset correction commit: dab81f77c3702a4fecfe7006f870e07bfa7ea7e1
