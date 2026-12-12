#!/usr/bin/env bash
# Minimum run for picture-patches.html: every level at phone portrait, then the last level at phone landscape.
# Usage: bash tools/browser-test/play-all.sh   (server on 127.0.0.1:8123 must be running). About 6-8 minutes.
set -u
cd "$(dirname "$0")"
fail=0
for l in 1 2 3 4 5 6 7 8 9; do node picture-patches-bot.mjs "$l" 390 844 150000 | grep -E "^level|console|FAIL" || fail=1; done
node picture-patches-bot.mjs 9 844 390 150000 | grep -E "^level|console|FAIL" || fail=1
exit $fail
