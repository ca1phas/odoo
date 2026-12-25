#!/bin/bash
# run.sh [-t secs] < snippet : the till helpers of this morning (with the address the program has now), my own on top, in my own browser (plug)
A=(); if [ "$1" = "-t" ]; then A=(-t "$2"); shift 2; fi
S=/tmp/claude-0/s/904649822862/scratchpad
{ cat $S/poswork/pre.js; sed 's#ci5n2Z8c730d1g5i687R4U1EfXeG9O1g2zfz6q0n8E9468fOcZ6geu3D7NcB091f.js#5scH980X7mcWf09A0Mf4cj8Y2faD93dpcR264I1Sec387Ye50L6PeI9Ubm0Vdo7M.js#' $S/plugwork/mine.js; cat $S/plugin_work/_t/mine2.js -; } | $S/uat/e "${A[@]}" plug 2>&1 | grep -v "^NOTE (supervision"
