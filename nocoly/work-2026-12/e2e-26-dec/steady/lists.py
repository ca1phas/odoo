"""Work lists for the clean round: per module every flow with a step that was not right in every repeat.   ./steady/lists.py  ->  steady/<module>.md"""
import json,glob,os,re,collections
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); M='crm sales pos purchase wms mrp service finance hr project master extra'.split(); tot=collections.Counter(); out=[]
for k in M:
    F={f['id']:f for f in json.load(open(f'{R}/flows/{k}.json'))['flows']}; T=collections.defaultdict(lambda: collections.defaultdict(list)); runs=collections.defaultdict(set)
    for d in sorted(glob.glob(f'{R}/rounds/*/')):
        r=os.path.basename(d[:-1]); p=f'{d}{k}.jsonl'
        if not os.path.exists(p): continue
        L={}
        for l in open(p): x=json.loads(l); L[(x['flow'],x['run'],x['no'])]=x
        for (f,n,no),x in L.items(): T[f][no].append((x['at'][5:16],r,x['result'],x)); runs[f].add((r,n))
    bad=[]
    for f in F:
        if f not in T: bad.append((f,None)); continue
        b={no:sorted(v,key=lambda z:z[0]) for no,v in T[f].items() if any(z[2]!='pass' for z in v)}
        last=max(runs[f],key=lambda z:max(q[0] for no in T[f] for q in T[f][no] if q[1]==z[0]))
        if b: bad.append((f,b))
    o=[f'# {k}: flows that are not steady yet\n']; steps=0
    for f,b in bad:
        o.append(f"\n## {f} {F[f]['name']}\nscript `tests/{k}/{f}.js`, {len(F[f]['steps'])} steps"+(', **never repeated by machine**' if b is None else f', {len(runs[f])} repeats'))
        for no,v in sorted((b or {}).items()):
            steps+=1; w=[z for z in v if z[2]!='pass'][-1]; x=w[3]; t=str(x.get('seen') or ''); m=[p for p in t.split('; ') if 'wanted' in p or '≠' in p]; e=re.sub(r'\x1b\[\d+m','',str(x.get('note') or ''))[:260]
            o.append(f"- step {no}: "+' '.join(f"{a} {r}:{q}" for a,r,q,_ in v)+f"\n  last wrong: {'; '.join(m)[:420] or e or t[-240:]}")
    open(f'{R}/steady/{k}.md','w').write('\n'.join(o)+'\n'); out.append((k,len(F),sum(1 for _,b in bad if b is not None),sum(1 for _,b in bad if b is None),steps))
for x in out: print('%-9s flows %3d | not steady %3d | never repeated %2d | steps %3d'%x)
print('all: not steady',sum(x[2] for x in out),'never repeated',sum(x[3] for x in out),'steps',sum(x[4] for x in out))
