#!/bin/bash
# . tools/webkit.sh   fetches Playwright's WebKit into /tmp/wk (for far: a minute, nothing is kept). Then: node tools/probe.mjs --webkit
mkdir -p /tmp/wk && cd /tmp/wk && npm init -y > /dev/null 2>&1 && npm i playwright > /dev/null 2>&1 && npx playwright install --with-deps webkit > /dev/null 2>&1 || echo 'no WebKit'
cd - > /dev/null
