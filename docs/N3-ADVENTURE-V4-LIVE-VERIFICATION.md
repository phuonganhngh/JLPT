# V4.07 authorized live verification protocol
Status: technical QA accepted; curriculum gate pending; not release approval.
Scope adjustment approved by the user on 2026-12-31. Live Account Sync is optional, not a release gate. Existing sync compatibility fixture results are retained; actual remote sync remains unverified.
## Mandatory curriculum gate
Use local preview of the verified V4 code (d8981c4b650a71a4950b3e6c2cb6f8d419d7ab06 or documentation-only successors). Open N3 through the existing authorized unlock flow. Export v4-live-report.json using the preview button. Require all 36 distinct target labels to resolve against the actual active byId map, correct kind and declared ID where present. Locked or fixture data cannot pass. Existing enrollment regression evidence is retained; no new manual enrollment exercise is required. Do not export decrypted curriculum, credentials or personal progress.
## Optional live sync
No account setup or remote writes are required for V4 acceptance. If separately requested, use isolated test profiles and preview-only progress storage; do not use production learner progress. Matching fingerprints alone do not establish remote sync.
## Acceptance
Curriculum 36/36 is the sole remaining mandatory V4.07 gate. Technical QA evidence: integration 52882774700 and browser 52882774728 passed, including 80/80 completion at both viewports and fixture JSON download. No merge or deploy authorized.
