#!/bin/bash
# the old plug-in with register/ in place of its own copy: built apart, src/ stays as it is
W=/tmp/claude-0/s/904649822862/scratchpad/plugin_work; O=$W/_t/oldreg
cd $W && python3 _t/mkreg.py && node register/css.mjs || exit 1
mkdir -p $O/src && cp -r src/. $O/src/ && cp mdye.json package.json postcss.config.js tailwind.config.js $O/ && ln -sfn ../../node_modules $O/node_modules
: > $O/src/POSTerminal.js; for f in sums basics; do : > $O/src/till/$f.js; done
python3 - <<'P'
p='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/oldreg/src/modules/Register.js'
t=open(p,encoding='utf-8',newline='').read()
def rep(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
rep("import POSTerminal from '../POSTerminal';","import POSTerminal from '../../../../register';\nimport { useNav } from '../ui/nav';")
rep("  const worksheetId = WS.workbench;","  const worksheetId = WS.workbench, { go } = useNav();")
rep("<POSTerminal key={active.rowid}","<POSTerminal go={go} key={active.rowid}")
open(p,'w',encoding='utf-8',newline='').write(t)
P
cd $O && npx --yes mdye-cli@0.1.5 build 2>&1 | grep -iE "error|compiled|cannot|unexpected" | head -4; ls -la $O/dist/bundle.js; sha256sum $O/dist/bundle.js
