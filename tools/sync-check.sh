#!/usr/bin/env bash
# Cloud sync end to end against the Firebase Auth and Firestore emulators (tests/e2e/sync_emulator.py).
# Needs Node (npx downloads firebase-tools once), Java (the Firestore emulator) and network for the Firebase SDK.
set -euo pipefail
PY=${PYTHON:-/usr/bin/python3}  # a Python with Playwright (CI sets PYTHON)
cd "$(dirname "$0")/.."
if ! curl -s -o /dev/null http://localhost:8777/; then
  python3 -m http.server 8777 >/dev/null 2>&1 &
  trap 'kill $!' EXIT
  sleep 1
fi
npx -y firebase-tools@13 emulators:exec --only auth,firestore --project demo-bq \
  "$PY tests/e2e/sync_emulator.py $* && node tools/reports.mjs --emulator | tee /dev/stderr | grep -q '1×  sky'"
