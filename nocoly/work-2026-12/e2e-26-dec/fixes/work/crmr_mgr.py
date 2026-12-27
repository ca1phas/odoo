"""LOST-15: which former manager do the two approver workflows see?   python3 fixes/work/crmr_mgr.py make | run <times> [coach|nocoach]"""
import sys,subprocess,time; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R)
from fixlib import *
from hap_cli.core import record as _rec, instance as ins
w=Sheet('Employees'); F={(c.get('alias') or c['controlName']):c for c in w.controls}; P=f'{R}/fixes/work/crmr_mgr.json'; J=json.load(open(P)) if os.path.exists(P) else {}
ME='f6e0fd6a-2667-4397-a758-e7333e49f24d'; A,B,C='6b202cd4a7d279fdd1bf4f79','6b20340f9f49f7a967ff3fac','6b20b5679f49f7a967061658'
def ctl(k,v): c=F[k]; return {'controlId':c['controlId'],'type':c['type'],'value':v}
def rel(i): return json.dumps([{'sid':i}]) if i else '[]'
def who(i): return json.dumps([{'accountId':i}]) if i else '[]'
def change(rid,**k): r=_rec.update_record(s,w.id,rid,[ctl(a,v) for a,v in k.items()],app_id=APP,check_rules=False); return r.get('resultCode') if isinstance(r,dict) else r
def rec(rid):
    d=_rec.get_record(s,w.id,rid)['rowData']; d=json.loads(d) if isinstance(d,str) else d
    def v(k):
        x=d.get(F[k]['controlId']); 
        try: x=json.loads(x) if isinstance(x,str) and x[:1]=='[' else x
        except ValueError: pass
        return [(y.get('fullname') or y.get('sid') or y.get('rowid') or '')[:14] for y in x] if isinstance(x,list) else (x or '')[:14]
    return {k:v(k) for k in ('parent_id','coach_id','leave_manager_id','expense_manager_id','x_previous_parent_ref')}
def runs(since,wf):
    o=subprocess.run([sys.executable,f'{R}/hist.py','--since',since,'--wf',wf,'--status','all'],capture_output=True,text=True).stdout; return [l for l in o.split('\n') if 'run ' in l]
if __name__=='__main__':
    if sys.argv[1]=='make':
        nm=[c for c in w.controls if c.get('attribute')==1][0]; print('title',nm['controlName'],'| required',[c['controlName'] for c in w.controls if c.get('required')])
        for k,n in (('E','TEST 26DEC CRMR Follower'),('X','TEST 26DEC CRMR Former Manager')):
            if not J.get(k):
                r=_rec.create_record(s,w.id,[{'controlId':nm['controlId'],'type':nm['type'],'value':n}],app_id=APP); d=r.get('data') or r; J[k]=d.get('rowid') or d.get('rowId') if isinstance(d,dict) else d; json.dump(J,open(P,'w'))
        l=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'appId':APP,'pageSize':500,'pageIndex':1,'status':1,'searchType':1,'filterControls':[]}); l=l.get('data') if isinstance(l.get('data'),list) else (l.get('data') or {}).get('data')
        J['T']=[x['rowid'] for x in l if ME in str(x.get(F['user_id']['controlId']))][0]; json.dump(J,open(P,'w')); print(J)
    else:
        for n in range(int(sys.argv[2])):
            change(J['E'],parent_id=rel(J['X'])); time.sleep(11)
            change(J['E'],leave_manager_id=who(ME),expense_manager_id=who(ME),**({'coach_id':'[]'} if 'nocoach' in sys.argv else {})); time.sleep(2); b=rec(J['E']); t=now().strftime('%Y-%m-%d %H:%M'); t1=now()
            change(J['E'],parent_id=rel(J['T'])); time.sleep(12); a=rec(J['E']); out=[]
            for nme,wf in (('time off',B),('expense',C)):
                for l in runs(t,wf)[-1:]:
                    d=ins.get_history_detail(s,re.search(r'run ([0-9a-f]{24})',l)[1]); f=[x.get('sourceId') for x in d.get('works') or [] if (x.get('flowNode') or {}).get('name')=='The previous manager']; out.append((nme,l[11:19],{J['X']:'the former one: right',J['T']:'THE NEW ONE: WRONG'}.get((f or [''])[0],f)))
            print(n+1,t1.strftime('%H:%M:%S'),'coach before',b['coach_id'],'previous before',b['x_previous_parent_ref'],'|',out,'| after: coach',a['coach_id'],flush=True)
