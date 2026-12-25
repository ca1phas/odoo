"""python3 lb/planub.py   which lots did the transfers of every done unbuild order move, and which are named on it?   (read only; writes lb/plan_ub.json)"""
import sys,json,concurrent.futures as cf
sys.argv=[sys.argv[0]]
from lots import *
UB='6b29ff7360452c88e554e7f3'; K=json.load(open('lb/ub.json')); w=Sheet('Unbuild Orders'); N={c['controlName']:c['controlId'] for c in w.controls}; ST={o['key']:o['value'] for c in w.controls if c['controlName']=='Status' for o in c['options']}
nm=lambda v: json.loads(v)[0]['name'] if v and v.startswith('[{') else ''
q=[]
for p in range(1,4):
    x=s.api_call('Worksheet','GetFilterRows',{'worksheetId':UB,'viewId':UB,'appId':APP,'searchType':1,'status':1,'pageSize':200,'pageIndex':p,'keyWords':'','filterControls':[],'sortControls':[],'isGetWorksheet':False}); x=x if isinstance(x,list) else x.get('data',x); x=x if isinstance(x,list) else x.get('data'); q+=x
    if len(x)<200: break
DONE='74349f32-44c3-4958-918a-76e94e66c1de'
def moved(t):
    o={}
    for l in pages(TR,t,'6ac327555e337edf2bf1bfb5') if t else []:
        if DONE in (l.get('6ac3239c0e590eb436fe2dec') or '') and sid(l.get(LL)): o[sid(l[LL])]=nm(l[LL])
    return sorted(o.items(),key=lambda a:a[1])
def one(r):
    b=row(UB,r['rowid']); a={'ref':b.get(N['Reference']),'id':r['rowid'],'state':[ST.get(z) for z in json.loads(b.get(N['Status']) or '[]')],'locked':bool(b.get('sys_lock')),'used':moved(sid(b.get(N['Product Transfer']))),'made':moved(sid(b.get(N['Components Transfer']))),'mo':nm(b.get(N['Manufacturing Order']))}
    a['had_used']=[z['rowid'] for z in pages(UB,r['rowid'],K['U'])]; a['had_made']=[z['rowid'] for z in pages(UB,r['rowid'],K['K'])]; return a
with cf.ThreadPoolExecutor(8) as ex: A=sorted(ex.map(one,q),key=lambda a:a['ref'] or '')
bad=[a for a in A if a['state']==['Done'] and (set(a['had_used'])!={u[0] for u in a['used']} or set(a['had_made'])!={u[0] for u in a['made']})]
json.dump(bad,open('lb/plan_ub.json','w'),indent=0); print(len(A),'unbuild orders,',sum(a['state']==['Done'] for a in A),'done;',len(bad),'done ones do not name the lots they moved')
for a in bad: print(a['ref'],a['mo'],'locked',a['locked'],'| used',[u[1] for u in a['used']][:5],'| made',[u[1] for u in a['made']][:5],'| named already',len(a['had_used']),len(a['had_made']))
