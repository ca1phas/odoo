from fixlib import *
from r5_new import cond,ref,branch
F='PRJ-B11'; HF='6b2e3566ee32e0febcf5296b'; HT='6b2e3566ee32e0febcf5296c'; W='6b2b3d48fde3866cd8d7407a'; H='6b20095c6833155b66a63998'
h=Flow(W,F,'sales2')
try:
    h.used={i for i,r in h.nodes.items() if r['type']==PATH}; doc=h.id('The document'); y=h.id('Yes'); old=h.id('Its hours not billed yet are on this invoice'); base=h.d(old)
    p=branch(h,y,'Was it made for the hours of a period?','For a period',[[cond(doc,7,HF,'Hours from (Service)',15,'7',[],'406'),cond(doc,7,HT,'Hours to (Service)',15,'7',[],'406')]],'For all hours')
    def make(after,name,extra):
        n=h.add(after,MANY,name,action='412',ws=H)
        def ch(d):
            for k in('appId','appType','actionId','fields','execute'): d[k]=copy.deepcopy(base[k])
            c=copy.deepcopy(base['filters'])
            for x in c[0]['conditions'][0]: x['nodeId']=n; x['nodeName']=name
            c[0]['conditions'][0]+=[cond(n,13,'6b20095da62994a5e39a4108','Date',15,cid,[ref(doc,7,f,nm,'406')],'412') for cid,f,nm in extra]; d['filters']=c
        g=h.set(n,ch); print(name,[(c['filedValue'],c['conditionId'],[v.get('controlName') or v['value'] for v in c.get('conditionValues') or []]) for c in g['filters'][0]['conditions'][0]],[(x['alias'],x['fieldValueName']) for x in g['fields']]); return n
    make(p[0],'Its hours of the period are on this invoice',(('40',HF,'Hours from (Service)'),('42',HT,'Hours to (Service)')))
    make(p[1],'All its hours not billed yet are on it',())
    h.remove(old,replaced=True); h.show()
    h.publish(['Its hours','All its hours','Was it made','For a','Is it an invoice?'],'an invoice made for the hours of a period takes only the hours of that period')
except BaseException:
    import traceback; traceback.print_exc(); h.drop()
