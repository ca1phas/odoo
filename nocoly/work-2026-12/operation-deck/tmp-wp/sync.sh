#!/bin/bash
# the till of the colleague, as it is: copied over my own copy, never changed here
S=/tmp/claude-0/s/904649822862/scratchpad; D=$S/deck/wp/src/modules/register; mkdir -p $D; cp -r $S/plugin_work/register/. $D/; diff -rq $S/plugin_work/register $D; (cd $D && cat index.js till/*.js hap.js till.css | sha256sum | cut -c1-16)
