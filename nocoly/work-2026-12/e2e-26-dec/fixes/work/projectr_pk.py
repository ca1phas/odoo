from projectr_lib import *
import collections
R=rows('Packages'); by={r['rowid']:r for r in R}; N,F,C,L='6ac3240d896787ba363049a6','6ac3240d896787ba363049a7','6ac3275a0e590eb436fe2fa4','6ac3275a0e590eb436fe2f98'
one=lambda v:(rel(v) or [(None,None)])[0]
c=collections.Counter(); 
for r in R:
    k=one(r.get(C))[0]; full=r.get(F) or ''; c['full name '+('empty' if not full else 'set')]+=1
    ch=[]; x=k
    while x and x in by and len(ch)<9: ch.append(by[x].get(N) or ''); x=one(by[x].get(C))[0]
    if ch: ok=all(n in full for n in ch); c['inside another, full name '+('names all of them' if ok else 'does NOT')]+=1; (not ok) and say('   ',r.get(N),'full',full,'chain',ch)
say(len(R),dict(c)); say(collections.Counter(re.sub(r'\d','9',r.get(N) or '') for r in R).most_common(8))
P=next(r for r in R if one(r.get(C))[0]); par=by[one(P.get(C))[0]]; name=par.get(N); say('parent',name,'child',P.get(N),P.get(F))
w=ws_id('Packages')
def cnt(ft,v): 
    f=[dict(controlId=F,dataType=2,spliceType=1,filterType=ft,values=[v],value=v,dateRange=0,dateRangeType=0,minValue='',maxValue='',isAsc=False,dynamicSource=[])]
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w,'viewId':w,'appId':APP,'pageSize':1000,'pageIndex':1,'status':1,'filterControls':f,'searchType':1,'getType':1}); d=r.get('data') or []; return len(d),P['rowid'] in [x['rowid'] for x in d]
for ft in (1,5): say('filter',ft,cnt(ft,name))
