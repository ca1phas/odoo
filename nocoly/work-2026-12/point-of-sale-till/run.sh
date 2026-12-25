#!/bin/bash
# run.sh [-t secs]  < snippet : puts pre.js in front of the snippet
A=(); if [ "$1" = "-t" ]; then A=(-t "$2"); shift 2; fi
cat /tmp/claude-0/s/904649822862/scratchpad/poswork/pre.js - | /tmp/claude-0/s/904649822862/scratchpad/uat/e "${A[@]}" pos
