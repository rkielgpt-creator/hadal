#!/bin/bash
# ship.sh "<title>" <bodyfile> : merge main in, test, open the pull request, merge it only if everything passed and main stood still
cd /home/user/hadal; B=claude/project-thread-53i74h; T="Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01DcjarAH5ta5Ae7ohGfGAAF"
git add -A; git diff --cached --quiet || git commit -qm "$1

$T"
git worktree remove --force /tmp/w/main 2>/dev/null
for try in 1 2 3; do
 git fetch -q origin main; git merge --no-edit origin/main 2>&1 | tail -1 || exit 1
 [ -z "$(git ls-files -u)" ] || { echo CONFLICT; exit 1; }
 python3 tools/manifest.py | tail -1; python3 tools/prepare.py 2>&1 | tail -1; rm -f /tmp/w/bad
 one(){ timeout 280 node tools/dry.mjs tests/$1.js --seed 112 >/tmp/w/t_$1.log 2>&1 && echo -n "$1 ok, " || { echo "$1 FAIL"; touch /tmp/w/bad; }; }
 L="passing wounds render journey_shoal"; [ $try = 1 ] && L="$L toll traits sisters ebb hero_moves footwork gait walkers dares whirl picture streaming journey"
 set -- "$1" "$2"; n=0; for t in $L; do one $t & n=$((n+1)); [ $((n%4)) = 0 ] && wait; done; wait; echo
 node tools/tests/gen_names.mjs || touch /tmp/w/bad; node tests/sounds.mjs | tail -1; [ ${PIPESTATUS[0]} = 0 ] || touch /tmp/w/bad
 [ -e /tmp/w/bad ] && { echo NOT MERGING: a test failed; exit 1; }
 git fetch -q origin main; [ "$(git rev-list --count HEAD..origin/main)" = 0 ] && break; [ $try = 3 ] && { echo main keeps moving; exit 1; }
done
git push origin $B 2>&1 | tail -1
P=$(gh api repos/rkielgpt-creator/hadal/pulls -f title="$1" -f head=$B -f base=main -F body=@$2 --jq .number) || exit 1
echo PR $P; gh api repos/rkielgpt-creator/hadal/issues/$P/assignees -f 'assignees[]=rkielgpt-creator' --jq .number >/dev/null; sleep 5
S=$(git rev-parse HEAD); M=$(gh api -X PUT repos/rkielgpt-creator/hadal/pulls/$P/merge -f merge_method=squash -f sha=$S --jq .merged); echo merged: $M
[ "$M" = true ] || exit 1
git fetch -q origin main; git checkout -qB $B origin/main; git push --force-with-lease=$B:$S origin $B 2>&1 | tail -1; git log -1 --oneline
