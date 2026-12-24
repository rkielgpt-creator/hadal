#!/bin/bash
# tools/release.sh [OUT] [options of tools/pwa.py]   makes everything the published repository holds, in OUT (default /home/claude/hadal):
# the game as a website, the one-file edition, the iPhone and desktop projects, and the workflows that build them on GitHub.
# It never commits and never pushes. Write docs/CHANGES.md first; docs/RELEASE.md explains the rest.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."
out=/home/claude/hadal; case "${1:-}" in ""|--*) ;; *) out=$1; shift ;; esac
python3 tools/build.py | tail -2
python3 tools/pwa.py "$out" "$@"
python3 platform/tests/xcode.py > /tmp/xcode.$$ || { grep WRONG /tmp/xcode.$$; rm -f /tmp/xcode.$$; echo "The iPhone project needs a look: platform/ios/pictures.py, platform/ios/project.py"; exit 1; }; rm -f /tmp/xcode.$$
rm -rf "$out/platform" "$out/.github/workflows"; mkdir -p "$out/platform" "$out/.github/workflows"
cp platform/game.py "$out/platform/"; for d in shared ios desktop; do cp -R "platform/$d" "$out/platform/"; done
rm -rf "$out"/platform/*/www "$out"/platform/*/target "$out"/platform/*/__pycache__ "$out"/platform/desktop/.gitignore
cp platform/workflows/*.yml "$out/.github/workflows/"
# every file of a release has a fingerprint, so git must not touch a single line ending
printf '* -text\n' > "$out/.gitattributes"; printf 'www/\ntarget/\n__pycache__/\n.DS_Store\n' > "$out/.gitignore"
echo "ready in $out ($(du -sh --exclude=.git "$out" | cut -f1)). Look at it, commit, push."
