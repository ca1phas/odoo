import json,sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
import build_flows_b as b
U='/tmp/claude-0/s/904649822862/scratchpad/uat/'
out={'module':'master','flows':b.F,'not_covered':[{'item':i,'why':w} for i,w in b.N]}
KEYS={'id','name','who','goal','kind','start','steps','covers','basis'}
for f in b.F:
    assert set(f)==KEYS,(f['id'],set(f)^KEYS); assert f['kind'] in('main','exception','setup','reporting')
    for s in f['steps']: assert s['type'] in('normal','refusal','automation','cross-module') and all(s[k] for k in('do','where','expect')),(f['id'],s['no'])
json.dump(out,open(U+'flows/master.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(b.F),'flows,',sum(len(f['steps']) for f in b.F),'steps,',len(b.N),'not covered')
print('; '.join(f"{f['id']} {f['name']} ({len(f['steps'])})" for f in b.F))
