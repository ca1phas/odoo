#!/usr/bin/env bash
cd /tmp/claude-0/s/904649822862/scratchpad/uat && python3 wmsblib/v.py && python3 -m json.tool verdicts/wmsb.json >/dev/null && echo json ok
