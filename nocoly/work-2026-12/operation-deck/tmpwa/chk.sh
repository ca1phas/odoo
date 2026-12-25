#!/bin/bash
# chk.sh <module> [extra check args]  -> pictures in tmpwa/shots/<module>
S=/tmp/claude-0/s/904649822862/scratchpad/deck; m=$1; shift
cd $S/wa && timeout 580 node tools/check.mjs --module $m --daemon 9329 --shots $S/tmpwa/shots/$m "$@" 2>&1
