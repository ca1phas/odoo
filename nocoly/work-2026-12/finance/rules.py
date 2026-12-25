import json,os,sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/fin')
from btns import names,opts,join,R
TY={1:'show',2:'hide',3:'editable',4:'READONLY',5:'REQUIRE',6:'ERROR',7:'lock',8:'unlock'}
q=sys.argv[1]; only=sys.argv[2].lower() if len(sys.argv)>2 else ''
for f in os.listdir(R):
    d=json.load(open(R+f))
    if d['info']['name']==q:
        for r in d['info'].get('rules') or []:
            if r.get('disabled'): continue
            items=[]
            for it in r.get('ruleItems') or []:
                cs=[names.get(c.get('controlId'),c.get('controlId')) for c in it.get('controls') or []]
                items.append(f"{TY.get(it.get('type'),it.get('type'))} {cs} {it.get('message') or ''}")
            line=f"- [{r.get('type')}] {r['name']} | WHEN {join(r.get('filters') or [])} | {' ; '.join(items)} | check {r.get('checkType')} hint {r.get('hintType')}"
            if only in line.lower(): print(line)
