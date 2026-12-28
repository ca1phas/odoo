"""E2E-PRJ-B9 on own tasks: made, and written again at once.   fy_tasks.py <label> <n of each kind>
   kind a: made in New, the same moment put into New again through its project (two events) · b: made without a stage, stage written at once · c: made in New, at once In Progress · g: made with a project and no stage, as the form does (two other workflows put it into New) · d: made in New, In Progress after 3 s, Done after 6 s"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_stages import *
P=f'{FIX}/work/fy/proj.json'; J=json.load(open(P)) if os.path.exists(P) else {}; PR=ct(TASK,'Project')['dataSource']
like='12f93175-2042-458a-ad94-27e3c56eca21'
if 'p' not in J:
    o=one(PR,like); st=sids(PR,'Tasks Stages',o)
    if not st: SS=[c for c in ctr(PR) if c['controlName']=='Tasks Stages'][0]; r=tries(s.api_call,'Worksheet','GetRowRelationRows',{'worksheetId':PR,'rowId':like,'controlId':SS['controlId'],'pageIndex':1,'pageSize':20,'getWorksheet':False}); r=r.get('data',r); st=[x['rowid'] for x in (r.get('data',r) if isinstance(r,dict) else r)]
    for k in ('p','q'): J[k]=add(PR,{'Name':f'TEST 28DEC FY Project {k}','Visibility':'All internal users','Tasks Stages':st,'Stage':sids(PR,'Stage',o)})
    S_=ct(TASK,'Stage')['dataSource']; tt=[c for c in ctr(S_) if c.get('attribute')==1][0]; J['stages']={one(S_,i).get(tt['controlId']):i for i in st}; json.dump(J,open(P,'w')); print('projects made',J); time.sleep(12)
S=J['stages']; label,n=A[0],int(A[1])
def go(q):
    kind,k=q; t0=time.time(); name=f'TEST 28DEC FY {label} {kind}{k}'
    v={'Title':name,'Project':J['p'],'Stage':S['New']}
    if kind in 'bg': del v['Stage']
    if kind=='a': v['Project']=J['q']
    t=add(TASK,v); want=S['New']
    if kind=='a': upd(TASK,t,{'Project':J['p']})
    if kind=='b': upd(TASK,t,{'Stage':S['New']})
    if kind=='c': upd(TASK,t,{'Stage':S['In Progress']}); want=S['In Progress']
    if kind=='d': time.sleep(3); upd(TASK,t,{'Stage':S['In Progress']}); time.sleep(3); upd(TASK,t,{'Stage':S['Done']}); want=S['Done']
    return kind,k,t,want
def rowsof(t): return sorted(rows(LOG,[{'controlId':ct(LOG,'Task')['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[t]}],50),key=lambda x:x['ctime'])
def judge(t,want):
    l=rowsof(t); c=collections.Counter()
    for x in l: c[(sids(LOG,'Stage',x) or [''])[0],(sids(LOG,'Project',x) or [''])[0]]+=float(val(LOG,'Change',x) or 0)
    c={k:v for k,v in c.items() if v}; return c=={(want,J['p']):1.0},[(val(LOG,'Stage',x),val(LOG,'Project',x)[-1:],val(LOG,'Change',x)[:4],x['ctime'][11:]) for x in l]
if __name__=='__main__':
    Q=[(k,i) for k in A[2] for i in range(1,n+1)] if len(A)>2 else [(k,i) for k in 'abcd' for i in range(1,n+1)]
    with cf.ThreadPoolExecutor(len(Q)) as ex: L=list(ex.map(go,Q))
    time.sleep(float(A[3]) if len(A)>3 else 34); ok=0
    for kind,k,t,want in L:
        g,l=judge(t,want); ok+=g; print('RIGHT' if g else 'WRONG',kind,k,l,'' if g else t)
        open(f'{FIX}/work/fy/tasks.jsonl','a').write(json.dumps(dict(at=stamp(),label=label,kind=kind,t=t,want=want,ok=g,rows=l))+'\n')
    print(hms(),ok,'of',len(L),'right')
