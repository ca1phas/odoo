"""the second question among the ids of the first; punctuation; other fields; many ids (only reads)"""
from posx_words import *
IN=lambda ids:[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'dateRange':0,'dateRangeType':0,'value':'','values':ids,'minValue':'','maxValue':'','dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[]}]
V,C,O=ws_id('Product Variants'),ws_id('Contacts'),ws_id('POS Orders')
n=lambda ws,q,f=None,**k: ask(ws,q,f,**k)
def two(ws,label,q):
    w=q.split(); a=n(ws,' '.join(w[:5])); ids=[x['rowid'] for x in a['data']]; b=n(ws,' '.join(w[5:]),IN(ids)); say(label,'| whole:',n(ws,q)['count'],'| first five:',a['count'],'| the rest among them:',b['count'])
two(V,'wrapping','TEST 26DEC POS r3 gift wrapping'); two(C,'Kira','TEST 26DEC MASTER r2 Kedai Kira Sdn. Bhd.'); two(C,'Harmoni','TEST 26DEC MASTER r2 Kedai Harmoni Sdn. Bhd.')
for q in ('Sdn. Bhd. Kira r2 Blah','Kedai Kira Sdn. Bhd. Blah','(Kira) Blah','Kedai, Kira','Kedai Kira','TEST-26DEC','TEST/26DEC'): say('contacts',repr(q),n(C,q)['count'])
r=n(C,'TEST 26DEC MASTER r2 Kedai Kira'); f=Sheet('Contacts','E2E-POS-B9','posx'); row=[x for x in r['data'] if 'Kira' in json.dumps(x,ensure_ascii=False)][0]
fields={c['controlName']:str(row.get(c['controlId']) or '') for c in f.controls if c['type'] in (2,3,4,5,33) and row.get(c['controlId'])}; say('filled texts of Kira:',list(fields)[:14])
for k in ('Phone','Email','Tax ID','Reference','City'):
    v=fields.get(k,''); 
    if v: say(' by',k,n(C,v.split()[0][-6:] if k!='Email' else v.split('@')[0][-8:])['count'],'| with a word of the name:',n(C,'Kira '+(v.split()[0][-6:] if k!='Email' else v.split('@')[0][-8:]))['count'])
a=n(O,'',size=1000); ids=[x['rowid'] for x in a['data']]; say('orders read',len(ids),'of',a['count'])
for m in (250,500,1000): 
    if len(ids)>=m: t=time.time(); say(m,'ids ->',n(O,'',IN(ids[:m]),size=1)['count'],round(time.time()-t,1),'s')
