# N3 Adventure V4.03A.1 Fantasy validation

Editorial dataset based on the approved Japanese–Vietnamese handoff and V4.03A commit `f6c258681eb1a3b0c74b94ccb1c946973da370fc`.

| Episode | Japanese characters | Writing sample sentences | Reading answer | Extension answer |
| --- | ---: | ---: | ---: | ---: |
| `time-travel-1` | 193 | 2 | 1 | 1 |
| `time-travel-2` | 260 | 3 | 1 | 1 |
| `time-travel-3` | 354 | 4 | 0 | 2 |
| `future-1` | 175 | 2 | 0 | 1 |
| `future-2` | 268 | 2 | 1 | 1 |
| `future-3` | 356 | 5 | 2 | 1 |

Focused validation passed for all six episodes. It checked the four replacement passage and translation pairs against the handoff, exact evidence substrings, answer indices, feedback counts, target membership, extension IDs and version metadata, and reading and writing lengths. The two original reading sections and all six baseline challenge objects were checked for exact preservation. Five writing objects are unchanged. The sixth, `future-3`, retains its context, prompt and field IDs, with the approved sample, translation and self-check text applied.

## Compatibility

- Episode and series IDs, artwork references, target assignments, stage order and original task objects remain unchanged. The six simulated challenges have separate editorial extension IDs, with no runtime migration or reuse of saved answer indices.
- The prior challenges for `time-travel-2`, `time-travel-3` and `future-3` refer to the previous passage or supporting details. Their metadata binds them to V4.03A for any future runtime adoption. The new editorial tasks use the revised materials.
- V3.1 resolver labels were checked from source. No new curriculum entries or live curriculum verification were required for this editorial update. No runtime code changed and the full suite was not run.

## Final patch validation

- The approved Japanese and Vietnamese sentence replacement in `time-travel-2` puts ～たまま in context. The target is retained and the existing evidence still matches exactly. The previous editorial item is resolved.
- Future runtime integration must preserve legacy challenge records for `time-travel-2`, `time-travel-3` and `future-3` as historical data only. Do not show these old tasks in new learning sessions.
- Focused validation confirmed the two exact text replacements and three metadata additions. A full JSON comparison after reversing those five edits matched the previous dataset.
