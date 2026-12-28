#!/bin/bash
cd /tmp/claude-0/s/540252497051/scratchpad/uft
w() { for i in $(seq 1 60); do ./t wmsr --wait -s 60 > fixes/work/projectr_w.tmp 2>&1; if grep -q "Traceback" fixes/work/projectr_w.tmp; then echo "lost the browser $(date)" >> fixes/work/projectr_w11.log; sleep 10; continue; fi; grep -q "still running" fixes/work/projectr_w.tmp || break; done; }
w
for p in 1 2 3; do echo "== part $p $(date)" >> fixes/work/projectr_w11.log; ./t wmsr E2E-WMS-11 --part $p -s 60 < fixes/work/projectr_w11_p$p.js >> fixes/work/projectr_w11.log 2>&1; w; cat fixes/work/projectr_w.tmp >> fixes/work/projectr_w11.log; done
echo ALL DONE >> fixes/work/projectr_w11.log
