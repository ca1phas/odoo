#!/bin/bash
# run.sh [-t secs]  < snippet : the shared till helpers in front of the snippet, in my own browser (gb)
A=(); if [ "$1" = "-t" ]; then A=(-t "$2"); shift 2; fi
cat /tmp/claude-0/s/904649822862/scratchpad/poswork/pre.js /tmp/claude-0/s/904649822862/scratchpad/plugwork/mine.js - | /tmp/claude-0/s/904649822862/scratchpad/uat/e "${A[@]}" gb
