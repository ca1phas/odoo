#!/bin/bash
# roletest.sh <tag> "<role>|<page>" …
cd /tmp/claude-0/s/904649822862/scratchpad/uat; export PYTHONPATH=$PWD; t=$1; shift
VM=$(python3 -c "import json; M=json.load(open('../nav/roles_live.json')); print(json.dumps({v['viewName']:v['viewId'] for v in next(s for s in M['Member']['sheets'] if s['sheetName']=='Operation Deck')['views']}))")
for x in "$@"; do ./e --restart $t >/dev/null 2>&1; { echo "const ROLE='${x%%|*}', PAGE='${x##*|}', VIEWMAP=$VM;"; cat roletest.js; } | timeout 300 ./e -t 290 $t 2>&1 | grep -v NOTE | cut -c1-1500; done
