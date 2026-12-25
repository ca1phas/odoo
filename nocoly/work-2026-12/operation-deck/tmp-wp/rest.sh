#!/bin/bash
S=/tmp/claude-0/s/904649822862/scratchpad; O=$S/deck/tmp-wp/rest.txt; : > $O; cp $S/deck/wp/dist/bundle.js $S/deck/tmp-wp/checked-bundle.js
for m in inventory purchase project; do echo "== $m" >> $O; $S/deck/tmp-wp/check.sh $m | tail -6 >> $O; done; echo finished >> $O
