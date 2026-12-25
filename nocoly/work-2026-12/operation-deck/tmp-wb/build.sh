#!/bin/bash
S=/tmp/claude-0/s/904649822862/scratchpad/deck; $S/tmp-wb/sync.sh | tail -12; cd $S/tmp-wb/next && time node /root/.npm/_npx/70db1dc30ef69039/node_modules/mdye-cli/cli.js build 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -iE -A5 'error|cannot|not found|warning|完成' | cut -c1-300 | head -24; ls -la dist/bundle.js
