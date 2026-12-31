# V4.07 authorized live verification protocol
Status: pending execution; not release approval.
Use a local preview of the exact feature branch commit, not production deployment. Use the existing authorized curriculum unlock flow and a dedicated test account. Never export decrypted curriculum, credentials, tokens or personal progress.
## Curriculum gate
In the unlocked preview, run the existing resolveN3Target against the actual active byId map for each of the 36 v4Targets labels. Record only label, resolved ID, kind and pass/fail. Check declared IDs where present, and verify the actual learning item and enrollment action for each mapping. Require 36/36 with no unresolved or wrong-kind mapping. Locked or fixture data cannot pass this gate.
## Sync gate
Use two isolated browser profiles signed into the same authorized test account. Back up test progress first. On A complete a V4 target, save a draft on another target and sync. On B pull and verify exact stable task IDs, answers, completion and draft. On B change a stage while A changes an independent draft; sync both and verify convergence. Exercise reveal removal against independent stage change, and confirm no revealed answer receives credit. Reload both profiles and verify persistence. Confirm existing V3.1 records, FSRS and XP unchanged. Record commit, timestamps, counts and pass/fail only; redact account identifiers and secrets. Do not overwrite a real learner account or resolve destructive conflicts automatically.
## Acceptance
Both gates require actual authorized session evidence. CI fixtures are insufficient. No merge or deploy authorized by this protocol.
