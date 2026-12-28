#!/usr/bin/env python3
"""Values that get lost inside a workflow (Travis, 26 Dec 2026, after the interview email without its place).
A step of HAP reads a field at the moment it runs. So a value that somebody typed into a window is gone for every step after the one that empties the window's fields.
  lost.py            reads health/wfd (dump_wf.py) → health/lost.json and a short list
  A  read after the same run emptied it          B  handed to a sub-process after it was emptied, or a sub-process that is not waited for while the parent empties it
  C  another workflow of the same record reads it by itself while this one empties it          D  a field of a window that no step reads and that no form shows"""
import json,glob,os,re,sys,collections
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; WSD=f'{R}/health/ws/*.json' if os.path.isdir(f'{R}/health/ws') else f'{R}/snap/ws/*.json'; REF=re.compile(r'\$([0-9a-f]{24})-(\w+)\$|#\{([0-9a-f]{24})\.(\w+)\}')
FN={}; WS={}; BT=[]
for p in glob.glob(WSD):
    d=json.load(open(p)); i=d['info']; WS[i['worksheetId']]=i['name']
    for c in i['template']['controls']: FN[c['controlId']]=(i['name'],c['controlName'],c.get('fieldPermission') or '111',c['type'],i['worksheetId'])
    b=d.get('btns') or []; b=b.get('data',b) if isinstance(b,dict) else b
    for x in b: BT.append((i['worksheetId'],x))
IDX={x['id']:x for x in json.load(open(f'{R}/snap/workflows.json'))}
def order(N):
    out=[]; start=next((i for i,v in N.items() if not v.get('typeId') and v.get('alias')=='trigger'),None) or next((i for i,v in N.items() if not v.get('typeId')),None); seen=set()
    def walk(i,path):
        while i and i in N and i not in seen:
            seen.add(i); v=N[i]; out.append((i,path))
            for f in v.get('flowIds') or []: walk(f,path+((i,f),))
            i=v.get('nextId')
    walk(start,()); return start,out
def reads(d,own):
    r=set()
    def go(o):
        if isinstance(o,dict):
            if o.get('filedId') and o.get('nodeId') and o['nodeId']!=own: r.add((o['nodeId'],o['filedId']))
            if o.get('controlId') and o.get('nodeId') and o['nodeId']!=own: r.add((o['nodeId'],o['controlId']))
            if o.get('fieldValueId') and o.get('nodeId'): r.add((o['nodeId'],o['fieldValueId']))
            if o.get('type')==6 and o.get('entityId') and o.get('roleId') and len(str(o['entityId']))==24: r.add((o['entityId'],o['roleId']))      # who a message goes to
            for v in o.values(): go(v)
        elif isinstance(o,list):
            for v in o: go(v)
        elif isinstance(o,str):
            for a,b,c,e in REF.findall(o): r.add((a or c,b or e))
    go({k:v for k,v in d.items() if k!='code'}); return r
def alias(N,D,start):                                            # searches that look for the record of another step by its id are the same record
    A={}
    for i,d in D.items():
        if (N.get(i,{}).get('typeId') or 0)==7:
            for f in d.get('filters') or []:
                for g in f.get('conditions') or []:
                    for c in g:
                        if c.get('filedId')=='rowid':
                            for v in c.get('conditionValues') or []:
                                if v.get('controlId')=='rowid' and v.get('nodeId'): A[i]=v['nodeId']
        if (N.get(i,{}).get('typeId') or 0)==6 and N[i].get('actionId')=='2' and d.get('selectNodeId'): A[i]=d['selectNodeId']
    def root(i,k=0): return root(A[i],k+1) if i in A and k<9 else i
    return root
def load(w):
    d=w if isinstance(w,dict) else json.load(open(f'{R}/health/wfd/{w}.json')); N,D=d['nodes'],d['det']; st,O=order(N); return d,N,D,st,O,alias(N,D,st)
def empties(d):                                                  # fields a step empties or puts back to a fixed value
    e={}
    for f in d.get('fields') or []:
        v=f.get('fieldValue'); fixed=v in ('0','',None) and not f.get('nodeId')
        if f.get('isClear'): e[f['fieldId']]='emptied'
        elif v=='0' and str(f.get('type'))=='36': e[f['fieldId']]='unticked'
    return e
def before(pa,pb):                                               # may the step on path pa have run before the one on pb (later in the list)?
    da=dict(pa); return all(da.get(k,v)==v for k,v in pb)
def scan(w):
    d,N,D,st,O,root=load(w); pos={i:n for n,(i,_) in enumerate(O)}; path=dict(O); out=[]; RD={i:reads(x,i) for i,x in D.items()}
    for i,p in O:
        v=N[i]
        if (v.get('typeId') or 0)!=6 or v.get('actionId')!='2': continue
        x=D.get(i,{}); tgt=root(x.get('selectNodeId') or v.get('selectNodeId') or ''); e=empties(x)
        if not e or not tgt: continue
        for j,q in O[pos[i]+1:]:
            if not before(p,q): continue
            for a,c in RD.get(j,()):
                if c in e and root(a)==tgt: out.append(('A',d['id'],d['name'],c,e[c],v.get('name'),N[j].get('name'),N[j].get('typeId')))
            if N[j].get('typeId')==16 and root(D[j].get('selectNodeId') or '')==tgt: out.append(('B1',d['id'],d['name'],','.join(e),'emptied before the sub-process',v.get('name'),N[j].get('name'),D[j].get('subProcessId')))
        for j,q in O[:pos[i]]:
            if N[j].get('typeId')==16 and not D[j].get('nextExecute') and before(q,p) and root(D[j].get('selectNodeId') or '')==tgt: out.append(('B2',d['id'],d['name'],','.join(e),'the sub-process is not waited for',v.get('name'),N[j].get('name'),D[j].get('subProcessId')))
    return out,tgtless(d,N,D,root)
def tgtless(d,N,D,root): return None
if __name__=='__main__':
    H=[os.path.basename(p)[:-5] for p in glob.glob(f'{R}/health/wfd/*.json')]; res=[]; T={}; E=collections.defaultdict(set)
    for w in H:
        d,N,D,st,O,root=load(w); T[w]=(N.get(st,{}).get('appId'),reads({k:v for k,v in enumerate(D.items()) if v[0]!=st},''),st)
        r,_=scan(w); res+=r
        for i,_p in O:
            if N[i].get('typeId')==6 and N[i].get('actionId')=='2':
                for c in empties(D.get(i,{})): E[c].add(w)
    on=lambda w: (IDX.get(w) or {}).get('enabled',True)
    A=[r for r in res if r[0]=='A']; print(len(H),'workflows read;  A',len(A),'reads after emptying')
    for r in sorted(set(A),key=lambda r:(r[2],r[3])): print('A |',r[1],r[2][:52],'|',FN.get(r[3],('?',r[3]))[1],'|',r[4],'by «'+str(r[5])+'», read by «'+str(r[6])+'» type',r[7])
    for r in [x for x in res if x[0][0]=='B']:
        sub=T.get(r[7]); 
        if not sub: continue
        hit=[c for c in r[3].split(',') if any(a==sub[2] and b==c for a,b in sub[1])]
        if hit: print(r[0],'|',r[1],r[2][:52],'|',[FN.get(c,('?',c))[1] for c in hit],'|',r[4],'| «'+str(r[5])+'» / «'+str(r[6])+'»')
    json.dump([list(map(str,r)) for r in res],open(f'{R}/health/lost.json','w'),ensure_ascii=False,indent=0)
