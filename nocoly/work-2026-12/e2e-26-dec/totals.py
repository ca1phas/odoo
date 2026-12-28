"""Every total (roll-up) of the app against the records it adds up, with the live field settings.  Read only.   python3 all_totals.py [worksheet,worksheet]"""
import sys,json,re,time,glob,collections,concurrent.futures as cf; import os; ONLY=sys.argv[1].split(',') if len(sys.argv)>1 else []
from hap_cli.core.session import Session
R=os.path.dirname(os.path.abspath(__file__)); s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
menu=json.load(open(f'{R}/snap/menu.json')); W={x['id']:x['name'] for x in menu if x['type']==0}
def ctr(ws):
    for k in range(4):
        try: r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':ws,'getRelationSearch':False,'resultType':3}); d=r.get('data',r); return ws,d.get('controls') or []
        except Exception as e: time.sleep(1+k)
    return ws,[]
with cf.ThreadPoolExecutor(8) as ex: F={(ws,c['controlId']):c for ws,l in ex.map(ctr,W) for c in l}
def page(ws,p):
    for k in range(5):
        try: q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':''}); d=q.get('data',q); return (d.get('data') if isinstance(d,dict) else d) or [],(q.get('count') or (d.get('count') if isinstance(d,dict) else 0) or 0)
        except Exception as e: err=e; time.sleep(1+k)
    raise err
ROWS={}
def every(ws):
    if ws not in ROWS:
        a,n=page(ws,1); P=(n+199)//200
        with cf.ThreadPoolExecutor(8) as ex: Q=list(ex.map(lambda p:page(ws,p)[0],range(2,P+1)))
        ROWS[ws]={x['rowid']:x for l in [a]+Q for x in l}
    return ROWS[ws]
def num(v):
    try: return float(v) if v not in(None,'') else 0.0
    except ValueError: return 0.0
sids=lambda v:[x['sid'] for x in json.loads(v)] if v and str(v).startswith('[{') else []
def key(v):
    if v in(None,''): return []
    t=str(v)
    if t.startswith('['):
        try: return [x.get('sid') if isinstance(x,dict) else str(x) for x in json.loads(t)]
        except Exception: return [t]
    return [t]
class Cannot(Exception): pass
def one(x,w,y):
    if y.get('dynamicSource'): raise Cannot('a condition that looks at another field')
    f=F.get((w,y['controlId']),{}); v=key(x.get(y['controlId'])); vals=[str(q) for q in y.get('values') or []] or ([str(y.get('value'))] if y.get('value') not in(None,'') else []); t=y['filterType']; typ=f.get('type')
    if typ==30: typ=f.get('sourceControlType') or 30
    num_=typ in(6,8,31,37,5) or (typ==53 and f.get('enumDefault2')==6)
    if t in(2,51,24): return (abs(num(x.get(y['controlId']))-float(vals[0]))<1e-9) if num_ and vals else (any(q in vals for q in v) or (typ==36 and vals==['0'] and v in([],['0'])))
    if t in(6,52): return (abs(num(x.get(y['controlId']))-float(vals[0]))>1e-9) if num_ and vals else (not any(q in vals for q in v) if typ!=36 else (v in([],['0']) if vals==['1'] else v==['1']))
    if t==7: return not v or v==['0'] and typ==29
    if t==8: return bool(v) and not (v==['0'] and typ==29)
    if t==13: return num(x.get(y['controlId']))>float(vals[0])
    if t==14: return num(x.get(y['controlId']))>=float(vals[0])
    if t==15: return num(x.get(y['controlId']))<float(vals[0])
    if t==16: return num(x.get(y['controlId']))<=float(vals[0])
    raise Cannot(f'filter kind {t}')
def passes(x,w,f):
    ok=None
    for g in f:
        if g.get('isGroup') or g.get('groupFilters'):
            r=None
            for y in g.get('groupFilters') or []: q=one(x,w,y); r=q if r is None else (r and q if y.get('spliceType')==1 else r or q)
            r=True if r is None else r
        else: r=one(x,w,g)
        ok=r if ok is None else (ok and r if g.get('spliceType')==1 else ok or r)
    return True if ok is None else ok
if __name__=='__main__':
    good=0; skip=collections.Counter(); wrong=[]; n=0
    for (ws,cid),c in sorted(F.items(),key=lambda k:(W[k[0][0]],k[1]['controlName'])):
        if c['type']!=37 or (ONLY and W[ws] not in ONLY) or 'obsolete' in c['controlName']: continue
        n+=1; r=F.get((ws,(c.get('dataSource') or '').strip('$'))); w=r and r.get('dataSource'); agg=c.get('enumDefault'); src=c.get('sourceControlId'); f=json.loads((c.get('advancedSetting') or {}).get('filters') or '[]')
        if not w or w not in W: skip['no such link: '+W[ws]+'.'+c['controlName']]+=1; continue
        if agg not in(5,6,2,3): skip[f'kind of total {agg}: '+W[ws]+'.'+c['controlName']]+=1; continue
        P_,C_=every(ws),every(w); back=r.get('sourceControlId'); bf=F.get((w,back)); S_=collections.defaultdict(list)
        try:
            if bf and bf.get('enumDefault')==1:
                for x in C_.values():
                    if passes(x,w,f):
                        for k in sids(x.get(back)): S_[k].append(x)
            elif r.get('enumDefault')==1 or any(str(x.get(r['controlId'])).startswith('[{') for x in list(P_.values())[:400]):
                for i,x in P_.items():
                    for k in sids(x.get(r['controlId'])):
                        if k in C_ and passes(C_[k],w,f): S_[i].append(C_[k])
                if bf:      # a list shows at most five linked records: the others are found from their side (28 Dec: a payment method with six tills)
                    for j_,x in C_.items():
                        if passes(x,w,f):
                            for k in sids(x.get(back)):
                                if k in P_ and all(y is not x for y in S_[k]): S_[k].append(x)
            else: raise Cannot('many to many')
        except Cannot as e: skip[str(e)+': '+W[ws]+'.'+c['controlName']]+=1; continue
        bad=[]
        for i,x in P_.items():
            l=S_.get(i,[]); q=[num(y.get(src)) for y in l]; v=len(l) if agg==6 else sum(q) if agg==5 else (max(q) if agg==2 else min(q)) if q else 0; h=num(x.get(cid))
            if abs(v-h)>max(.011,abs(v)*1e-6): bad.append((i,h,round(v,4),x.get('ctime','')[2:16],x.get('utime','')[5:16]))
        if bad: wrong.append((W[ws],c['controlName'],cid,len(bad),len(P_),bad[:6])); print('LOOK',W[ws],'›',c['controlName'],cid,'agg',agg,'|',len(bad),'of',len(P_),bad[:4],'| filter',[(F.get((w,y['controlId']),{}).get('controlName'),y['filterType'],y.get('values') or y.get('value')) for g in f for y in (g.get('groupFilters') or [g])][:4],flush=True)
        else: good+=1
    print(n,'totals:',good,'right,',len(wrong),'to look at,',sum(skip.values()),'not checked'); [print('   not checked:',k) for k in skip]; json.dump(wrong,open(f'{R}/health/totals-'+time.strftime('%d-%H%M',time.gmtime(time.time()+8*3600))+'.json','w'),ensure_ascii=False)
