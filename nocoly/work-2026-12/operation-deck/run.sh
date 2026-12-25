#!/bin/bash
# run.sh <port> <module…>: looks at every screen of these modules with the built bundle
cd /tmp/claude-0/s/904649822862/scratchpad/deck/plugin; p=$1; shift
for m in "$@"; do timeout 900 node tools/check.mjs --module $m --daemon $p > ../run/$m.txt 2>&1; echo "exit $?" >> ../run/$m.txt; done
