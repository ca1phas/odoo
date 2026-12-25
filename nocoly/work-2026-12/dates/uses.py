import json,re,collections
F={}
for f in ('flows.jsonl','flows2.jsonl'):
    for l in open(f,encoding='utf-8'):
        try: o=json.loads(l)
        except Exception: continue
        F[o['id']]=o
C=json.load(open('../nav/controls_dates.json')); N=C['names']; ctl={}; 
for w,l in C['controls'].items():
    for c in l or []: ctl[c['controlId']]=(w,c)
def kind(c):
    t=c['type']; b=c.get('sourceControlType') if t==30 else c.get('enumDefault2') if t in(37,53) else (15 if t==38 and c.get('enumDefault')==2 else None) if t==38 else t
    return {15:'D',16:'T'}.get(b) if t in(15,16,30,37,53,38) else None
date={i:(kind(c),N[w],c['controlName'],c['type']) for i,(w,c) in ctl.items() if kind(c)}
if __name__=='__main__':
    print('workflows',len(F),'date fields',len(date),collections.Counter((v[0],v[3]) for v in date.values()))
    TY={0:'start',1:'branch',2:'branch path',6:'write',7:'search',8:'webhook',9:'formula',10:'message',11:'email',12:'delay',13:'get many',14:'code',16:'sub-process',17:'push',18:'file',20:'pbp',21:'json',27:'notice',29:'loop',31:'ai'}
    use=collections.Counter(); ex=collections.defaultdict(list)
    for w,o in F.items():
        for n in o.get('nodes') or []:
            d=n['d']; t=json.dumps(d,ensure_ascii=False)
            tok={(a,b) for a,b in re.findall(r'\$([0-9a-f]{24})-([0-9a-f]{24})\$',t) if b in date}; st=set()
            def walk(x,path=''):
                if isinstance(x,dict):
                    for k,v in x.items():
                        if k in('fieldValueId','controlId','filedId') and v in date: st.add((k,v,path))
                        walk(v,path+'/'+k)
                elif isinstance(x,list):
                    for v in x: walk(v,path)
            walk({k:v for k,v in d.items() if k not in('controls',)})
            for a,b in tok: use[(TY.get(n['type'],n['type']),'text token',date[b][0])]+=1; ex[(TY.get(n['type'],n['type']),'text token',date[b][0])].append((o['name'],n['name']))
            for k,v,p in st: use[(TY.get(n['type'],n['type']),k+' in '+p.strip('/')[:40],date[v][0])]+=1; ex[(TY.get(n['type'],n['type']),k+' in '+p.strip('/')[:40],date[v][0])].append((o['name'],n['name']))
    for k,v in sorted(use.items(),key=lambda x:(x[0][0] if isinstance(x[0][0],str) else str(x[0][0]),-x[1])): print(v,k,ex[k][0])
