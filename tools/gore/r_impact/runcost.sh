#!/bin/bash
# runcost.sh : both trees on all tiers, one after another
cd /tmp/r_impact; : > cost.txt
for q in 2 0; do for b in base snap; do echo "== $b" >> cost.txt; BASE=/tmp/r_impact/$b timeout 230 node cost.mjs $q chorister >> cost.txt 2>&1; done; done
for b in base snap; do echo "== $b" >> cost.txt; BASE=/tmp/r_impact/$b timeout 230 node cost.mjs 1 hermit,penitent >> cost.txt 2>&1; done
echo done >> cost.txt
