# Windows quickstart — V4 live verification
Wait for the verification-tool CI to pass before using this guide.
1. Install Node.js 24 LTS and Git if missing. In Git Bash or PowerShell, clone the feature branch into a NEW directory: git clone --branch feature/n3-adventure-v4 --single-branch https://github.com/phuonganhngh/JLPT.git JLPT-v4-preview
2. Double-click JLPT-v4-preview/scripts/start-v4-live.cmd. Keep the terminal open. Open http://localhost:3000/?v4-live=1 in a dedicated browser profile.
3. Unlock N3 using your existing authorized access method. Click V4 Live Verification — Export report. Send only the generated JSON, not credentials or screenshots of secrets.
4. For live sync use two isolated profiles and a dedicated test GitHub account with a private kitsune-progress repository and authorized fine-grained token. Preview mode writes progress-v1.preview.json, not production progress-v1.json. Follow N3-ADVENTURE-V4-LIVE-VERIFICATION.md. Export before/after reports from both profiles after successful sync. Matching fingerprints alone do not prove remote sync: require nonempty changed progress, fresh sync success and convergence after independent edits.
5. Close the terminal when done. No deployment or merge is needed.
The launcher is statically checked in CI; actual Windows execution and live authentication remain unverified until performed.
