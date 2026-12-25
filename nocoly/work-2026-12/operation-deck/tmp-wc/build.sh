#!/bin/bash
# resolve, build, and say only what matters
set -o pipefail; cd /tmp/claude-0/s/904649822862/scratchpad/deck/wc && node tools/resolve.mjs 2>&1 | cut -c1-300 | grep -v '^  note' | tail -30 && node /root/.npm/_npx/70db1dc30ef69039/node_modules/mdye-cli/cli.js build 2>&1 | grep -i -A6 'error\|构建代码完成' | cut -c1-300 | head -40
