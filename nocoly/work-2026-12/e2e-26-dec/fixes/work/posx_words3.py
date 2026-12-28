"""how many ids one question takes; the word search on orders by customer and on records with more fields (only reads)"""
from posx_words import *
IN=lambda ids:[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'dateRange':0,'dateRangeType':0,'value':'','values':ids,'minValue':'','maxValue':'','dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]}]
O=ws_id('POS Orders'); L=ws_id('POS Order Lines'); ids=[]
for p in range(1,5):
    r=s.api_call('Worksheet','GetFilterRows',{'appId':APP,'worksheetId':L,'viewId':L,'searchType':1,'status':1,'pageIndex':p,'pageSize':1000,'keyWords':'','filterControls':[],'sortControls':[],'isGetWorksheet':False}); r=r if 'resultCode' in r else r['data']; ids+=[x['rowid'] for x in r['data']]
    if len(r['data'])<1000: break
say('lines read',len(ids),'of',r['count'])
for m in (500,1000,2000,4000):
    if len(ids)>=m: t=time.time(); a=ask(L,'',IN(ids[:m]),size=1); say(m,'ids ->',a.get('count'),a.get('resultCode'),round(time.time()-t,1),'s')
c=Sheet('POS Orders','E2E-POS-B9','posx').c('Customer')['controlId']; r=ask(O,'',size=1000); by={}
for x in r['data']:
    for y in json.loads(x.get(c) or '[]'): by.setdefault(y['name'],set()).add(x['rowid'])
long={k:v for k,v in by.items() if len(k.split())>5}; say('customers with more than five words:',{k[:70]:len(v) for k,v in long.items()})
five={}
for k in by: five.setdefault(' '.join(k.split()[:5]),[]).append(k)
for k,v in five.items():
    if len(v)>1 and len(k.split())==5: say('same five words:',k,'|',[x[len(k):][:40] for x in v]); q=v[0]; w=q.split(); a=ask(O,' '.join(w[:5]))
    else: continue
    say('  till today:',ask(O,q)['count'],'| of this customer:',len(by[q]),'| the rest among them:',ask(O,' '.join(w[5:]),IN([x['rowid'] for x in a['data']]))['count'] if a['data'] and w[5:] else '-')
