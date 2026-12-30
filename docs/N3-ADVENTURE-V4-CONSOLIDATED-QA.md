# V4.05 consolidated academic QA

Status: conditional editorial acceptance; runtime and unlocked curriculum pending.

Reviewed six datasets, 34 episodes, 10 activities, 36 declared targets. Structural check: unique item IDs 44; exact evidence, reading answer bounds, option feedback counts, writing samples and task answer bounds passed before corrections. Original distribution 40 choice, 2 sort, 1 order, 1 multi. Revised distribution {"choice":35,"multi":2,"sort":5,"order":2}.

## Corrections
- time-travel-2 challenge: multi
- yokai-3 challenge: sort
- mars-2 challenge: order
- ancient-city-3 challenge: sort
- school-7 challenge: sort
- what-if: restore branching editorial contract
- future-3: missing numeric translation
- midnight-call-2: distinguish suspicion from verified identity
- future-news: remove reference to absent headline

## Remaining acceptance gates
- Actual unlocked curriculum resolver for all 36 targets; declaration counts are not actual grammatical production coverage. Require per-target human review of usage and explicit production requirements before final academic signoff.
- Runtime must normalize differing writing schemas, preserve V3.1 task IDs/answers/drafts, hide samples/feedback until submission and support branch extension. No browser verification performed.
- School passage lengths intentionally retained; no claim of official JLPT calibration. Distractors still often obvious; learner difficulty not empirically validated.
- Scientific principles reviewed for consistency (mass invariant, lunar/Mars gravity, solar tides, conditional models); no external source audit performed.
- No merge/deploy. No Codex.

Commits: f702ec782fb8ef60bc01d8aff14d410f81c81838, 882eb0054807e9d9efd8845b01c203d869da9c23, 052482be31b24ec039073351da842f95fdee3666, 136cd96c77651972580182f78260c841084f6093, c47a5350457074852db495285c7dd81ce2752823, ed49617800aaf5049b8842e9c97ca25a196859ef
