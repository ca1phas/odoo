from fixlib import *
from r5_new import cond,ref
F='PRJ-B11'; HF='6b2e3566ee32e0febcf5296b'; HT='6b2e3566ee32e0febcf5296c'; W='6b2b3d48fde3866cd8d7407a'
h=Flow(W,F,'sales2')
doc=h.id('The document'); n=h.id('Its hours not billed yet are on this invoice')
def ch(ign,tries):
    def c(d):
        for cid,f,nm in (('40',HF,'Hours from (Service)'),('42',HT,'Hours to (Service)'))[:tries]:
            d['filters'][0]['conditions'][0].append({**cond(n,13,'6b20095da62994a5e39a4108','Date',15,cid,[ref(doc,7,f,nm,'406')],'412'),**ign})
    return c
for name,c in (('same',lambda d:None),('plain',ch({},2)),('ignValue',ch({'ignoreValueEmpty':True},2))):
    try: h.set(n,c); print(name,'ok'); h._read()
    except Exception as e: print(name,str(e)[:80])
g=h.d(n); print([(c['filedValue'],c['conditionId'],c['ignoreEmpty'],c['ignoreValueEmpty']) for c in g['filters'][0]['conditions'][0]])
print({k:v for k,v in g.items() if k not in('filters','controls','appList') and v not in(None,'',[],{})})
h.drop()
