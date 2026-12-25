#!/bin/bash
# my modules into the copy of the improved engine (tmp-wb/next), names resolved with its own tool
S=/tmp/claude-0/s/904649822862/scratchpad/deck; N=$S/tmp-wb/next/src/modules
cp $S/wb/src/modules/{manufacturing,maintenance,repairs,fleet}.js $N/ && cp $S/wb/src/modules/dash/manufacturing.js $N/dash/
python3 - <<'P'
N='/tmp/claude-0/s/904649822862/scratchpad/deck/tmp-wb/next/src/modules/'
p=N+'index.js'; s=open(p).read()
for k in ['manufacturing','maintenance','repairs','fleet']:
    if f"'./{k}.js'" not in s: s=s.replace("\nexport const MODULES = { ",f"import {k} from './{k}.js';\n\nexport const MODULES = {{ {k}, ",1).replace("\n\nimport","\nimport")
open(p,'w').write(s)
p=N+'dash/index.js'; s=open(p).read()
if 'manufacturingOverview' not in s: s=s.replace("\nexport default { ","import manufacturingOverview from './manufacturing.js';\n\nexport default { manufacturingOverview, ",1)
open(p,'w').write(s)
P
cd $S/tmp-wb/next && node tools/resolve.mjs --snap /tmp/claude-0/s/904649822862/scratchpad/uat/snap 2>&1 | cut -c1-420 | grep -v "note  .*hidden in the app"
