# usage: python3 -I addv.py < json {"flow":{...},"findings":[...],"noticed":[...]}
import json,sys
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/master.json'
d=json.load(open(p)); n=json.load(sys.stdin)
if 'flow' in n: d['flows']=[f for f in d['flows'] if f['id']!=n['flow']['id']]+[n['flow']]
for f in n.get('findings',[]): d['findings']=[x for x in d['findings'] if x['id']!=f['id']]+[f]
for i,ex in n.get('addto',{}).items():
    for f in d['findings']:
        if f['id']==i:
            for k,v in ex.items():
                if isinstance(f.get(k),list): f[k]+=[v]
                else: f[k]=((f.get(k)+' ') if f.get(k) else '')+v
d['noticed']+=n.get('noticed',[])
json.dump(d,open(p,'w'),indent=1,ensure_ascii=False); print(len(d['flows']),len(d['findings']))
