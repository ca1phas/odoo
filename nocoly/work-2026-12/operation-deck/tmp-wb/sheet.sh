#!/bin/bash
# sheet.sh <module> <name-view>... : a contact sheet of two columns -> sheet.jpg
S=/tmp/claude-0/s/904649822862/scratchpad/deck; m=$1; shift; l=(); for x in "$@"; do l+=("$S/tmp-wb/shots/$m/$m.$x.jpg"); done; python3 $S/tmpwa/sheet.py $S/tmp-wb/sheet.jpg 2000 2 "${l[@]}"
