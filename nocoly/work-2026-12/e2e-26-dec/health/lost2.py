#!/usr/bin/env python3
"""Values lost inside a run, the wide search (26 Dec 2026). Uses lost.py's readers; reads health/wfd (dump_wf.py) and snap/ws. Read only.
  lost2.py [--class A,L,Q,B,C,O,X,P] [--mod sales] [--all]      prints the hits not yet judged in health/lost-judged.json, and the counts; --all prints the judged ones too
  A emptied, then read (any step that reads the field; single, batch and find-and-update steps)      L a list that HAP fetches again at each use, after a value it depends on was changed
  Q a search or total that filters on a field the run changed before, and whose condition the new value no longer meets      B a sub-process (and what it calls) reads a field that its caller empties
  C another workflow, started by the same record, reads a field this one empties      O overwritten by another value, then read by a message, mail, print, code or new record      X the record was deleted, then read      P printed after emptying"""
import sys,re,json,os,glob,collections
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import lost
from lost import FN,WS,IDX,WSD,order,empties,alias
WI={w['id']:w for w in json.load(open(f'{R}/snap/wfindex.json'))}; MOD=lambda w:(WI.get(w) or {}).get('module') or '-'; ON=lambda w:(WI.get(w) or {}).get('on',True)
fname=lambda c:FN.get(c,('?',c))[1]; hidden=lambda c:FN.get(c,('','','111'))[2][:1]=='0'; fws=lambda c:FN.get(c,('?',))[0]
PARAM='6038a1cbf18158039fb40e68'; TALK={5:'message',10:'sms',11:'mail',17:'on screen',27:'notice',18:'print',14:'code'}
# fields computed from a field (formula, lookup, roll-up), so they change with it
DER=collections.defaultdict(set)
for p in glob.glob(WSD):
    for c in json.load(open(p))['info']['template']['controls']:
        a=c.get('advancedSetting') or {}
        if c['type'] in (31,32,37,38,53,30): 
            for x in set(re.findall(r'[0-9a-f]{24}',' '.join(str(v) for v in (c.get('dataSource') if c['type'] in(31,38,53,32) else '',c.get('sourceControlId'),a.get('defaultfunc') if c['type']==53 else '')))): DER[x].add(c['controlId'])
for p in glob.glob(WSD):                                          # the other side of a two-way relation changes with it
    for c in json.load(open(p))['info']['template']['controls']:
        if c['type']==29 and c.get('sourceControlId') in FN and FN[c['sourceControlId']][3]==29: DER[c['controlId']].add(c['sourceControlId'])
def closure(c,seen=None):
    seen=set() if seen is None else seen
    for x in DER.get(c,()):
        if x not in seen: seen.add(x); closure(x,seen)
    return seen
def writes(v,x):                                                  # (field, what it becomes, is it a fixed value) of any step that changes records
    t=(v.get('typeId') or 0,v.get('actionId')); out={}
    if t not in ((6,'2'),(13,'412'),(7,'421')): return out
    e=empties(x)
    for f in x.get('fields') or []:
        c=f['fieldId']
        if c in e: out[c]=(e[c],True,'' if f.get('isClear') else '0')
        elif f.get('nodeId') or '$' in str(f.get('fieldValue') or ''): out[c]=('another value',False,f.get('fieldValue') or (f.get('nodeId'),f.get('fieldValueId')))
        else: out[c]=('a fixed value',True,f.get('fieldValue'))
    return out
def lazy(v,x): return (v.get('typeId') or 0)==13 and v.get('actionId') in ('400','401','404') and not x.get('execute')
def filt(x):                                                      # (field, condition, fixed values, value steps) a search filters on; a search keeps them in one of two places
    out=[]
    for f in (x.get('filters') or x.get('conditions') or []):
        for g in (f.get('conditions') or [] if isinstance(f,dict) and 'conditions' in f else [f] if isinstance(f,list) else []):
            for c in g:
                if isinstance(c,dict) and c.get('filedId'): out.append((c.get('filedId'),str(c.get('conditionId')),[y.get('value') for y in c.get('conditionValues') or [] if y.get('value') not in (None,'')],[(y.get('nodeId'),y.get('controlId')) for y in c.get('conditionValues') or [] if y.get('nodeId')]))
    return out
def rds(i,v,x):                                                   # every (step, field) this step reads
    r=set(lost.reads(x,i)); t=(v.get('typeId') or 0,v.get('actionId'))
    if t in ((6,'20'),(13,'401'),(13,'404'),(1001,'401'),(6,'4')) and x.get('selectNodeId'):
        for f in x.get('fields') or []: r.add((x['selectNodeId'],f['fieldId']))
    return r
def uses(x,i):                                                    # steps whose record(s) this step uses
    s=set(re.findall(r'"(?:nodeId|selectNodeId|fieldNodeId|sureNodeId)": "([0-9a-f]{24})"',json.dumps({k:v for k,v in x.items() if k!='code'}))); s|={a for a,b in lost.reads(x,i)}; s.discard(i); return s
class W: pass
def load(p):
    d=json.load(open(p)); o=W(); o.id=d['id']; o.name=d['name']; o.N=d['nodes']; o.D=d['det']; o.start,o.O=order(o.N); o.root=alias(o.N,o.D,o.start); o.pos={i:n for n,(i,_) in enumerate(o.O)}; o.path=dict(o.O)
    o.par={i for i,v in o.N.items() if v.get('typeId')==1 and v.get('gatewayType')==1}
    o.R={i:rds(i,o.N[i],o.D.get(i,{})) for i,_ in o.O}; o.Wr={i:writes(o.N[i],o.D.get(i,{})) for i,_ in o.O}; o.lz={i for i,_ in o.O if lazy(o.N[i],o.D.get(i,{}))}
    o.ws=(o.N.get(o.start) or {}).get('appId'); return o
def before(o,a,b):                                                # may a have run before b?
    if o.pos[a]>=o.pos[b]: return False
    da=dict(o.path[a]); return all(k in o.par or da.get(k,v)==v for k,v in o.path[b])
def meets(cond,vals,new):                                         # does the new fixed value still meet the condition? None = cannot say
    vals=[x.get('key') if isinstance(x,dict) else x for x in vals]
    if cond in ('7','31'): return new not in ('',None,'0','[]')
    if cond in ('8','32'): return new in ('',None,'[]')
    if cond in ('1','9') and vals: return any(str(new)==str(x) or str(x) in str(new) for x in vals) if new not in ('',None) else False
    if cond in ('2','10') and vals: return not any(str(new)==str(x) for x in vals)
    return None
ALL={}
def world():
    for p in glob.glob(f'{R}/health/wfd/*.json'): o=load(p); ALL[o.id]=o
    return ALL
def allreads(w,seen=None):                                        # fields read anywhere in a workflow and in what it calls
    o=ALL.get(w); seen=seen or set()
    if not o or w in seen: return {}
    if hasattr(o,'ar'): return o.ar
    out={}
    for i,r in o.R.items():
        for a,c in r: out.setdefault(c,(w,i))
        for c,*_ in filt(o.D.get(i,{})): out.setdefault(c,(w,i))
        if o.N[i].get('typeId') in (16,29) and o.D.get(i,{}).get('subProcessId'):
            for c,s in allreads(o.D[i]['subProcessId'],seen|{w}).items(): out.setdefault(c,s)
    o.ar=out; return out
def scan(o):
    H=[]; nm=lambda i:o.N[i].get('name'); ty=lambda i:o.N[i].get('typeId') or 0
    def add(k,u,j,c,what,more=''): H.append(dict(k=k,wf=o.id,name=o.name,mod=MOD(o.id),on=ON(o.id),u=u,step=nm(u),j=j,by=nm(j),t=ty(j),f=c,field=fname(c),ws=fws(c),what=what,more=more))
    seq=[i for i,_ in o.O]
    for u in seq:
        w=o.Wr[u]
        if ty(u)==6 and o.N[u].get('actionId')=='3' or o.N[u].get('actionId')=='413' and ty(u)==13:
            tg=o.root(o.D.get(u,{}).get('selectNodeId') or '')
            for j in seq:
                if before(o,u,j) and any(o.root(a)==tg for a,c in o.R[j]) and tg: add('X',u,j,next(c for a,c in o.R[j] if o.root(a)==tg),'the record was deleted')
            continue
        if not w: continue
        tg=o.root(o.D.get(u,{}).get('selectNodeId') or '') or u; uws=o.D.get(u,{}).get('appId') or o.N[u].get('appId'); later=[j for j in seq if before(o,u,j)]
        for c,(what,fixed,new) in w.items():
            der=closure(c); emp=what in ('emptied','unticked')
            for j in later:
                got=[(a,x) for a,x in o.R[j] if x==c or x in der]
                if emp:
                    for a,x in got:
                        if a==u: continue
                        add('A',u,j,x,what+('' if x==c else ' (computed from '+fname(c)+')'),'same record' if o.root(a)==tg else 'other step «'+str(o.N.get(a,{}).get('name'))+'»')
                elif ty(j) in TALK or (ty(j)==6 and o.N[j].get('actionId')=='1'):
                    for a,x in got:
                        if o.root(a)==tg and a!=u: add('O',u,j,x,what+('' if x==c else ' (computed from '+fname(c)+')'),TALK.get(ty(j),'new record'))
                if ty(j)==18 and emp and o.root(o.D.get(j,{}).get('selectNodeId') or '')==tg: add('P',u,j,c,'printed after it was '+what)
                # a list fetched again at each use
                for l in uses(o.D.get(j,{}),j)&o.lz:
                    if not before(o,l,u): continue
                    x=o.D[l]
                    for fc,cond,vals,ns in filt(x):
                        if fc==c or fc in der:
                            m=meets(cond,vals,new) if fixed and fc==c else None
                            if m is not True: add('L',u,j,fc,'the list «'+str(nm(l))+'» filters on it; now '+str(what)+(' '+repr(new)[:20] if fixed and not emp else ''),{None:'?',False:'no longer met'}[m]+' cond '+cond+' '+','.join(map(str,vals))[:40])
                        for a,y in ns:
                            if y==c and (o.root(a)==tg): add('L',u,j,c,'the list «'+str(nm(l))+'» compares with it; now '+what)
                    if ty(l)==13 and o.N[l].get('actionId') in('401','404') and any(o.root(a)==tg and y==c for a,y in o.R[l]): add('L',u,j,c,'the list «'+str(nm(l))+'» follows it; now '+what)
                # a search or total that runs later
                if ty(j) in (7,13,9) and j not in ():
                    for fc,cond,vals,ns in filt(o.D.get(j,{})):
                        if fc==c and fixed and meets(cond,vals,new) is False: add('Q',u,j,c,'searched for its old value; now '+what+(' '+repr(new)[:14] if not emp else ''),'cond '+cond+' '+','.join(map(str,vals))[:40])
            # sub-processes
            for j in seq:
                if ty(j) not in (16,29): continue
                sub=o.D.get(j,{}).get('subProcessId'); ar=allreads(sub) if sub else {}
                hit=[x for x in ([c]+list(der)) if x in ar]
                if not hit or not emp: continue
                if before(o,u,j): add('B',u,j,hit[0],what+' before the sub-process','read in '+ALL[ar[hit[0]][0]].name+' «'+str(ALL[ar[hit[0]][0]].N[ar[hit[0]][1]].get('name'))+'»')
                elif before(o,j,u) and not o.D[j].get('nextExecute'): add('B',u,j,hit[0],what+' while the sub-process runs (not waited for)','read in '+ALL[ar[hit[0]][0]].name+' «'+str(ALL[ar[hit[0]][0]].N[ar[hit[0]][1]].get('name'))+'»')
    return H
def key(h): return '|'.join((h['k'],h['wf'],h['u'],h['j'],h['f']))
if __name__=='__main__':
    a=sys.argv[1:]; opt=lambda n,d='':a[a.index(n)+1] if n in a else d
    world(); H=[]
    for o in ALL.values(): H+=scan(o)
    seen={}; 
    for h in H: seen.setdefault(key(h),h)
    H=list(seen.values()); json.dump(H,open(f'{R}/health/lost2.json','w'),ensure_ascii=False)
    J=json.load(open(f'{R}/health/lost-judged.json')) if os.path.exists(f'{R}/health/lost-judged.json') else {}
    print(len(ALL),'workflows read,',sum(len(o.O) for o in ALL.values()),'steps in their order,',sum(len(r) for o in ALL.values() for r in o.R.values()),'reads,',sum(len(w) for o in ALL.values() for w in o.Wr.values()),'writes')
    C=collections.Counter((h['k'],'on' if h['on'] else 'off') for h in H); print(dict(sorted(C.items())))
    ks=opt('--class').split(',') if opt('--class') else []; m=opt('--mod')
    for h in sorted(H,key=lambda h:(h['k'],h['mod'],h['name'],h['u'],h['j'])):
        if (ks and h['k'] in ks) and (not m or h['mod']==m) and h['on'] and ('--all' in a or key(h) not in J): print(h['k'],h['mod'],h['wf'][-5:],h['name'][:46],'|',h['ws'][:16]+'.'+h['field'][:30],'|',h['what'],'| by «'+str(h['step'])[:34]+'» then «'+str(h['by'])[:34]+'» t'+str(h['t']),'|',h['more'][:90])
