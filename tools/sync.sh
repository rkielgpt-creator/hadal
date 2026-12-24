#!/bin/bash
# tools/sync.sh   brings everyone else's landed work into your copy (commits your own first)
cd "$(dirname "$(readlink -f "$0")")/.."; b=$(git branch --show-current); git add -A; git commit -qm "wip $b" 2>/dev/null; git merge -q --no-edit main 2>&1 | tail -5; if git diff --name-only --diff-filter=U | grep -qx src/manifest.json; then git rm -q --cached -f src/manifest.json; [ -z "$(git diff --name-only --diff-filter=U)" ] && git commit -q --no-edit; fi; git status -s | head -5; echo "synced $b"
