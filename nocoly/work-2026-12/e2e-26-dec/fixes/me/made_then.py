"""Read-only: records made on 28 Dec 11:10:50-11:31:30 in the worksheets that a changed order can reach, that are not test records of ours."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
import concurrent.futures as cf, glob
W={}
for p in glob.glob('snap/ws/*.json'):
    d=json.load(open(p)); d=d.get('info') or d; W[d.get('name')]=d.get('worksheetId') or p.split('/')[-1][:-5]
N=[n for n in ('Projects','Tasks','Invoices','Invoice Lines','Transfers','Stock Moves','Purchase Orders','Purchase Order Lines','Payments','Journal Items','Manufacturing Orders','Orders','Activities','Subscriptions') if n in W]
def one(n):
    ws=W[n]; F=[{'controlId':'ctime','dataType':16,'spliceType':1,'filterType':13,'value':'2026-12-28 11:10:50','dateRange':0},{'controlId':'ctime','dataType':16,'spliceType':1,'filterType':15,'value':'2026-12-28 11:31:30','dateRange':0}]
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':1000,'pageIndex':1,'status':1,'getType':1,'searchType':1,'keyWords':'','filterControls':[],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); d=r.get('data') or r; d=d if isinstance(d,list) else d.get('data',[])
    v=[x for x in d if '2026-12-28 11:10:50'<=x['ctime']<='2026-12-28 11:31:30']; return n,len(v),[x for x in v if 'TEST 26DEC' not in json.dumps(x,ensure_ascii=False)],len(d)
with cf.ThreadPoolExecutor(5) as ex:
    for n,k,o,l in ex.map(one,N): print('%-22s made in those minutes %3d, without a test name %3d'%(n,k,len(o)),[(x['rowid'][:8],x['ctime'][11:19],(x.get('caid') or {}).get('fullname') if isinstance(x.get('caid'),dict) else str(x.get('caid'))[:30],[str(v)[:40] for k2,v in x.items() if isinstance(v,str) and 3<len(v)<40 and not v.startswith(('[','{','2026'))][:3]) for x in o][:3])
if len(sys.argv)>1 and sys.argv[1]=='transfers':
    ws=W['Transfers']; w=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':ws,'getTemplate':True}); w=w.get('data',w); C={c['controlId']:c['controlName'] for c in w['template']['controls']}
    n,k,o,l=one('Transfers'); H=json.load(open('fixes/work/b34/harm_orders.json')); print('transfers without a test name',len(o))
    for x in sorted(o,key=lambda x:x['ctime']):
        v={}
        for i,z in x.items():
            nm=C.get(i)
            if nm in('Reference','Source Document','Contact','Operation Type','Sales Order','Status','Scheduled Date','Stock Reference','Return of','Back Order of') and z not in(None,'','[]'):
                try: j=json.loads(z); z=(j[0].get('name') if isinstance(j,list) and j and isinstance(j[0],dict) else z)
                except Exception: pass
                v[nm]=str(z)[:40]
        print(x['ctime'][11:19],v,'| of a touched order' if any(h in json.dumps(x) for h in H) else '')
