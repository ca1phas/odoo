# keeps verdicts/pos.json: python3 verd.py flow '<json>' | finding '<json>' | notice '<text>' | show
import json,sys,os
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/pos.json'
d=json.load(open(P)) if os.path.exists(P) else {'module':'pos','flows':[],'findings':[],'noticed':[]}
def put(l,x): 
    for i,y in enumerate(l):
        if y['id']==x['id']: l[i]={**y,**x}; return
    l.append(x)
k=sys.argv[1]
if k=='flow': put(d['flows'],json.loads(sys.argv[2]))
elif k=='finding': put(d['findings'],json.loads(sys.argv[2]))
elif k=='notice':
    if sys.argv[2] not in d['noticed']: d['noticed'].append(sys.argv[2])
elif k=='drop': d['findings']=[f for f in d['findings'] if f['id']!=sys.argv[2]]; d['noticed']=[n for n in d['noticed'] if not n.startswith(sys.argv[2])]
elif k=='show':
    for f in d['flows']: print(f['id'],f['verdict'],'-',f['why'][:160])
    for f in d['findings']: print(f['id'],f['flow'],f['step'],f['kind'],'-',f['title'])
    sys.exit()
d['flows'].sort(key=lambda f:f['id']); json.dump(d,open(P,'w'),ensure_ascii=False,indent=1)
print('ok',len(d['flows']),'flows',len(d['findings']),'findings',len(d['noticed']),'noticed')
