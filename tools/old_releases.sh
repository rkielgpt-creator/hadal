#!/bin/bash
# tools/old_releases.sh [drop]   The site keeps only its last three releases (GitHub Pages holds 1 GB). The tests that play an older one need it back:
# this takes them out of the history into v/, and drop removes them again before a commit
C=4f2755e; cd "$(dirname "$0")/.."; for h in 43ebb5ce1c 46dcf82d4c 151e32c407 3483cb1d46 5c41b48487 9e6aa27d13 d670486359 4d982d2a02; do
  if [ "$1" = drop ]; then git ls-files --error-unmatch "v/$h/index.html" > /dev/null 2>&1 || rm -rf "v/$h"; elif [ ! -d "v/$h" ]; then git archive "$C" "v/$h" | tar x; fi; done
