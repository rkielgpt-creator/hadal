#!/bin/bash
# tools/land.sh "what changed"   syncs with main, runs the smoke test, then puts your work into the shared game
cd "$(dirname "$(readlink -f "$0")")/.."; b=$(git branch --show-current); m=${1:-work}; [ "$b" = main ] && { echo "land from a seat's copy"; exit 1; }
# src/manifest.json is written by tools/manifest.py on every run and is not kept in git: when two copies of it disagree, neither matters
join(){ git merge -q --no-edit main >/tmp/join_$$ 2>&1 && { rm -f /tmp/join_$$; return 0; }; if git diff --name-only --diff-filter=U | grep -qx src/manifest.json; then git rm -q --cached -f src/manifest.json; [ -z "$(git diff --name-only --diff-filter=U)" ] && git commit -q --no-edit && { rm -f /tmp/join_$$; return 0; }; fi; cat /tmp/join_$$; rm -f /tmp/join_$$; return 1; }
git add -A; git commit -qm "$b: $m" 2>/dev/null; if ! join; then echo "CONFLICT: fix the files above, git add them, git commit, then land again"; git diff --name-only --diff-filter=U; exit 1; fi
tools/smoke.sh || { echo "NOT LANDED: the game does not pass the smoke test"; exit 1; }
# Others may have landed meanwhile. Then their work is merged in here, the two together are played once without a browser (seconds), and it goes in; nobody waits twice.
exec 9>/tmp/slots/git.lock; flock 9
if ! git -C /home/claude/game merge -q --ff-only $b 2>/dev/null; then
  if ! join; then echo "CONFLICT with what landed while testing: fix the files below, git add them, git commit, then land again"; git diff --name-only --diff-filter=U; exit 1; fi
  o=$(timeout 240 node tools/dry.mjs 2>&1); if ! echo "$o" | grep -q "smoke ok"; then echo "NOT LANDED: together with what landed while testing it breaks:"; echo "$o" | grep -v "agent-proxy" | head -5; exit 1; fi
  git -C /home/claude/game merge -q --ff-only $b 2>/dev/null || { echo "main moved while testing: run land again"; exit 1; }
fi
echo "landed: $(git log -1 --format='%h %s')"
