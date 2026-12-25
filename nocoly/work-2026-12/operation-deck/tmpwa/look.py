# look.py <worksheet> <word>  : lookups/formulas/rollups and what they read
import json,sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
menu=[m for m in json.load(open(S+'/menu.json')) if m['type']==0]; byname={}
for m in menu: byname.setdefault(m['name'],m['id'])
byid={m['id']:m['name'] for m in menu}; allf={}
def ws(i):
    if i not in allf:
        try: allf[i]={c['controlId']:c for c in json.load(open(f'{S}/ws/{i}.json'))['info']['template']['controls']}
        except Exception: allf[i]={}
    return allf[i]
import re
n=sys.argv[1]; words=[w.lower() for w in sys.argv[2:]]; cs=ws(byname[n])
for c in cs.values():
    if words and not any(w in c['controlName'].lower() for w in words): continue
    if c['type'] in (30,37):
        r=cs.get((c.get('dataSource') or '').strip('$')); t=ws(r['dataSource']) if r else {}; s=t.get(c.get('sourceControlId'))
        print(c['controlName'],'t',c['type'],'<-',r and r['controlName'],'.',s and s['controlName'],'agg',c.get('enumDefault') if c['type']==37 else '','filt',len(json.loads((c.get('advancedSetting') or {}).get('filters') or '[]')))
    elif c['type'] in (31,53,38):
        e=(c.get('dataSource') or '')+' '+((c.get('advancedSetting') or {}).get('defaultfunc') or ''); e=re.sub(r'\$([0-9a-f]{24})\$',lambda m:'$'+(cs.get(m.group(1),{}).get('controlName') or m.group(1))+'$',e)
        print(c['controlName'],'t',c['type'],'=',e[:420])
