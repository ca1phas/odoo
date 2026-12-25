import json,re,collections,subprocess
from role_new import *
ID={n:i for i,n in D['sheets'].items()}
# the lists each deck module really works with: its actions' ws, in the order of the file
js=r"""
import fs from 'node:fs'; import path from 'node:path'; const d='/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/src/modules/'; const out={};
for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.js')&&!['index.js','common.js'].includes(f))){ const t=fs.readFileSync(d+f,'utf8'); const ws=[...t.matchAll(/\bws:\s*'([^']+)'/g)].map(m=>m[1]); const c={}; ws.forEach(w=>c[w]=(c[w]||0)+1); out[f.slice(0,-3)]=c; }
console.log(JSON.stringify(out));"""
mods=json.loads(subprocess.run(['node','--input-type=module','-e',js],capture_output=True,text=True).stdout)
names=list(M); print('module | lists | roles by the share of its lists they can open')
for m,c in mods.items():
    ls=[w for w in c if w in ID]; fit={n:sum(sees(R[n][ID[w]]) for w in ls)/max(1,len(ls)) for n in names}
    print(m,len(ls),ls[:4],'|',', '.join(f"{n} {round(100*v)}%" for n,v in sorted(fit.items(),key=lambda x:-x[1]) if v>=.45))
