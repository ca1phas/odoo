#!/bin/bash
cd /tmp/claude-0/s/904649822862/scratchpad/deck/wa && node tools/resolve.mjs --quiet && node /root/.npm/_npx/70db1dc30ef69039/node_modules/mdye-cli/cli.js build 2>&1 | grep -iE 'error|cannot|not found|完成' | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-300 | head -8
