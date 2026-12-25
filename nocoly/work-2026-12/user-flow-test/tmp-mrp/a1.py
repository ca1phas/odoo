import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
def allr(wid):
    out=[];p=1
    while 1:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':wid,'viewId':wid,'appId':APP,'pageSize':1000,'pageIndex':p,'status':1,'searchType':1,'filterControls':[]}); d=r.get('data',r); d=d if isinstance(d,list) else d.get('data',[]); out+=d
        if len(d)<1000: return out
        p+=1
n=lambda x: float(str(x or 0).replace(',','') or 0)
def rel(v):
    try: return json.loads(v)[0]['sid']
    except Exception: return ''
N='6b179246050e3b2a11cf36c5'; i=ctrls(N) if 0 else s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':N,'getTemplate':True}); i=i.get('data',i); print(i['name'],[(c['controlId'][-4:],c['controlName'],c['type'],','.join(o['value'] for o in c.get('options') or [])) for c in i['template']['controls'] if len(c['controlId'])==24]); NC={c['controlName']:c['controlId'] for c in i['template']['controls']}
SM='6ac3228d6f62fbbb4fe6e613'; j=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':SM,'getTemplate':True}); j=j.get('data',j); print([(c['controlId'],c['controlName'],c['type']) for c in j['template']['controls'] if c['controlId'] in('6b1792347b41a95eb7211642','6b17a888e65be97d2481de5c','6b1792347b41a95eb721163f','6b1792347b41a95eb7211640','6b1792347b41a95eb7211643','6b1792347b41a95eb7211645')])
PV='6aa90c161204328eb1af1b82'; mv=allr(SM); nt=allr(N); pv=allr(PV); pt=allr('6aa8ea0c4a22ad87b728cf0b'); print(len(mv),len(nt),len(pv))
pj=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':'6aa8ea0c4a22ad87b728cf0b','getTemplate':True}); pj=pj.get('data',pj); H=[c['controlId'] for c in pj['template']['controls'] if c['controlName']=='How it is costed'][0]
how={r['rowid']:str(r.get(H)) for r in pt}
prod=[c['controlId'] for c in j['template']['controls'] if c['controlId']=='6ac327555e337edf2bf1bf62'][0]
json.dump(dict(mv=[{k:r.get(k) for k in('rowid','ctime',prod,'6b1792347b41a95eb7211642','6b17a888e65be97d2481de5c','6b1792347b41a95eb721163f')} for r in mv],nt=nt),open('tmp-mrp/a1.json','w'))
from collections import defaultdict
q=defaultdict(float); v=defaultdict(float); nq=defaultdict(float); nv=defaultdict(float)
for r in mv:
    p=rel(r.get(prod)); q[p]+=n(r.get('6b1792347b41a95eb7211642')); v[p]+=n(r.get('6b17a888e65be97d2481de5c'))
print([(x.get(NC['Kind']),x.get(NC['Quantity']),x.get(NC['Old Value']),x.get(NC['New Value']),x.get(NC['Adjustment'])) for x in nt][:8]) if 1 else (nt[0] and {k:x for k,x in nt[0].items() if len(k)==24})
bad=ok=0
PC='6aa90c69f363582dd37a6229'
pp=[k for k in pv[0] if k=='6aa90c7d4a22ad87b728e9f0']
for r in pv:
    p=r['rowid']
    if 'AVCO' not in how.get(rel(r.get('6aa90c7d4a22ad87b728e9f0')),''): continue
    qn=vn=0
    for x in nt:
        if any(isinstance(y,str) and p in y for k,y in x.items()): qn+=n(x.get(NC['Quantity'])) if x.get(NC['Kind'])=='opening' else 0; vn+=n(x.get(NC['Adjustment']))
    tq=q[p]+qn; tv=v[p]+vn; c=n(r[PC])+n(r.get('6b2df52fee32e0febcf4f610'))
    if abs(tq)<1e-6 and abs(tv)<.005: continue
    d=tv-tq*c
    if abs(d)>0.02: bad+=1; print('DIFF',r.get('6aa90cd04720c515252bf923'),'q',round(tq,3),'v',round(tv,2),'cost',c,'q*c',round(tq*c,2))
    else: ok+=1
print('ok',ok,'bad',bad)
from collections import Counter
print(H,Counter(list(how.values())).most_common(4),'moves with value',sum(1 for r in mv if n(r.get('6b17a888e65be97d2481de5c'))),'pv keys',[k in pv[0] for k in('6aa90c7d4a22ad87b728e9f0',PC)], str(pv[5].get('6aa90c7d4a22ad87b728e9f0'))[:120])
