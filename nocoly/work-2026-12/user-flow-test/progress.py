import json,os,time,glob
t=n=j=g=0; B={'satisfied':0,'partly':0,'bug':0}; FB=FG=C=0; M=[('sales',['sales','salesb']),('crm',['crm']),('pos',['pos']),('purchase',['purchase']),('wms',['wms','wmsb','wmsc','wmsd','wmsz']),('mrp',['mrp','mrpb']),('service',['service']),('finance',['finance','finb']),('hr',['hr']),('project',['project']),('master',['master'])]
for name,ks in M:
    d=S=fl=vj=b=q=c=0; Vs=[]; last=''
    for k in ks:
        L={}
        for l in open(f'results/{k}.jsonl'):
            try: r=json.loads(l)
            except Exception: continue
            L[(r['flow'],str(r['no']))]=r['result']; last=max(last,r['at'][5:16])
        F=json.load(open(f'flows/{k}.json'))['flows']; S+=sum(len(f['steps']) for f in F); d+=sum((f['id'],str(s['no'])) in L for f in F for s in f['steps']); fl+=len(F)
        try: v=json.load(open(f'verdicts/{k}.json'))
        except Exception as e: print(k,'verdict file unreadable now'); continue
        Vs+=[x['verdict'] for x in v['flows']]; b+=sum(x['kind']=='bug' for x in v['findings']); q+=sum(x['kind']!='bug' for x in v['findings'])
        if os.path.exists(f'recheck/{k}.json'): c+=len(json.load(open(f'recheck/{k}.json'))['checks'])
    for x in Vs: B[x]+=1
    t+=d; n+=S; j+=len(Vs); g+=fl; FB+=b; FG+=q; C+=c
    print(f"{name:9}{d:4}/{S:<4} flows {len(Vs)}/{fl} S{Vs.count('satisfied')} P{Vs.count('partly')} B{Vs.count('bug')} | bugs {b} gaps {q} checked {c} | last {last}")
print('all',t,'/',n,'flows',j,'/',g,B,'bugs',FB,'gaps',FG,'checked',C)
for J in sorted(glob.glob('/root/.claude/projects/-home-user-odoo/*/subagents/workflows/*/journal.jsonl'),key=os.path.getmtime)[-2:]:
    R=[json.loads(l) for l in open(J)]; ty=[str(x.get('type') or x.get('status')) for x in R]; print('run',J.split('/')[-2],{a:ty.count(a) for a in set(ty)},'last write',time.strftime('%H:%M',time.gmtime(os.path.getmtime(J)+8*3600)))
