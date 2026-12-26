"""E2E-FIN-B8: gives the journal items their matching numbers back.   match_restore.py plan | try | all | check     No workflow listens to this field; writes only the field Matching # (and Matching # of 9 matches in groups that had two numbers)"""
import sys,json,os,time,collections,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import record as rec
M='6b15fb0d6833155b66a41c9b'; RES='6b15fb127b41a95eb720ab03'; JI=ws_id('Journal Items'); RC=ws_id('Reconciliations'); PLAN=f'{FIX}/backup/matching-numbers-2026-12-26.json'
def plan():
    T=json.load(open('/dev/shm/target.json')); R=json.load(open('/dev/shm/rec.json')); J={r['rowid']:r for r in json.load(open('/dev/shm/ji.json'))}; w=Sheet('Reconciliations'); w.load(); c={x['controlName']:x['controlId'] for x in w.controls}
    rel=lambda v:[x.get('sid') for x in json.loads(v)] if v else []; par={}; E=[]; new={}; mat={}; how=collections.Counter()
    def find(x):
        par.setdefault(x,x)
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    for r in R:
        d,k=rel(r.get(c['Debit Move'])),rel(r.get(c['Credit Move']))
        if d and k: par[find(d[0])]=find(k[0]); E.append((d[0],k[0],int(r[c['Number']]),r.get(c['Matching #']) or '',r['rowid']))
    G=collections.defaultdict(list)
    for e in E: G[find(e[0])].append(e)
    for l in G.values():
        it={x for e in l for x in e[:2]}; ms={e[3] for e in l}
        if len(ms)>1:                                            # two numbers in one settled group: the first one counts, P while something is open
            v=('P' if any(abs(float(J.get(x,{}).get(RES) or 0))>0.004 for x in it) else '')+str(min(e[2] for e in l))
            for x in it:
                if x in J and (J[x].get(M) or '')!=v: new[x]=v; how['group rule']+=1
            for e in l:
                if e[3]!=v: mat[e[4]]=(e[3],v)
        else:
            m=next(iter(ms))
            for x in it:
                if x not in J or J[x].get(M): continue
                t=T.get(x)
                if t is None: how['no log: '+x]+=1; continue
                new[x]=m if t.lstrip('P')==m.lstrip('P') else t; how['log and match agree' if t==m else 'match (P changed later)' if t.lstrip('P')==m.lstrip('P') else 'log']+=1
    left=[x for x in T if x not in new]; how['in the log, but in no match']=len(left)
    json.dump(dict(items={x:[J[x].get(M) or '',v] for x,v in new.items()},matches=mat,left=left),open(PLAN,'w'),indent=0); print(dict(how)); print('items',len(new),'matches',len(mat),'left',left[:5])
def write(ws,ids,cid,v): rec.batch_update_rows(s,ws,ids,[{'controlId':cid,'type':2,'value':v}],trigger_workflow=True,check_rules=False,fill_defaults=False)
do=sys.argv[1]
if do=='plan': plan()
if do in ('try','all'):
    P=json.load(open(PLAN)); by=collections.defaultdict(list); w=Sheet('Reconciliations'); w.load(); mc=[x['controlId'] for x in w.controls if x['controlName']=='Matching #'][0]
    for x,(o,v) in P['items'].items(): by[v].append(x)
    jobs=[(JI,ids,M,v) for v,ids in by.items()]+[(RC,[x],mc,v) for x,(o,v) in P['matches'].items()]; jobs=jobs[:2] if do=='try' else jobs; t=time.time(); bad=[]
    def one(j):
        for k in range(3):
            try: write(*j); return None
            except Exception as e: err=repr(e)[:200]; time.sleep(1+k)
        return (j[3],err)
    with cf.ThreadPoolExecutor(14) as p: bad=[b for b in p.map(one,jobs) if b]
    print(do,len(jobs),'numbers written in',int(time.time()-t),'s; failed:',bad[:5]); 
    if do=='try': print(jobs)
