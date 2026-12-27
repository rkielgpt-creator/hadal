#!/bin/bash
# ship.sh title bodyfile : commit, push, PR, assign, squash merge, restart branch
set -e; cd /home/user/hadal; T="$1"
git add -A
git commit -q -m "$T" -m "$(cat $2)" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Dcjar99qYizeFn5zycJ8eT"
git push -q --force-with-lease -u origin claude/project-thread-gtnrs5
B="<!-- claude-projects-attribution: {\"github_login\":\"rkielgpt-creator\"} -->
_Requested by **Ryan Kielhorn** · [project thread](https://claude.ai/code/project/chan_019jqYMD8keJjk6b2z86Kh9T?thread=cmsg_019jqYMD8keJjk6b2z86Kh9TPgN9jJhzUDQJETRtvraqG4)_

$(cat $2)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01Dcjar99qYizeFn5zycJ8eT"
N=$(gh api repos/rkielgpt-creator/hadal/pulls -f title="$T" -f head=claude/project-thread-gtnrs5 -f base=main -f body="$B" -q .number)
gh api repos/rkielgpt-creator/hadal/issues/$N/assignees -f 'assignees[]=rkielgpt-creator' >/dev/null || true
echo "PR $N"; sleep 4
gh api -X PUT repos/rkielgpt-creator/hadal/pulls/$N/merge -f merge_method=squash -q '.message+" "+.sha'
git fetch -q origin main; git checkout -q -B claude/project-thread-gtnrs5 origin/main; git log --oneline -1; git status --short
