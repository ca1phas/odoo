from fixlib import *
from fixlib import _fn,_wf
from r5_new import cond,ref
F='PRJ-B11'; HF='6b2e3566ee32e0febcf5296b'; HT='6b2e3566ee32e0febcf5296c'; W='6b2b3d48fde3866cd8d7407a'
_wf.rollback_version(s,W); unlock(W); print(wf_info(W)['status'])
h=Flow(W,F,'sales2')
try:
    doc=h.id('The document'); n=h.id('Its hours not billed yet are on this invoice'); assert len(h.nodes)==6
    def ch(d):
        for cid,f,nm in (('40',HF,'Hours from (Service)'),('42',HT,'Hours to (Service)')):
            d['filters'][0]['conditions'][0].append({**cond(n,13,'6b20095da62994a5e39a4108','Date',15,cid,[ref(doc,7,f,nm,'406')],'412'),'ignoreValueEmpty':True,'ignoreEmpty':True})
    g=h.set(n,ch); print([(c['filedValue'],c['conditionId'],c['ignoreEmpty'],c['ignoreValueEmpty'],[v.get('controlName') for v in c.get('conditionValues') or []]) for c in g['filters'][0]['conditions'][0]])
    h.publish(['Its hours not billed yet'],'an invoice made for the hours of a period takes only the hours of that period')
except BaseException:
    import traceback; traceback.print_exc(); h.drop()
f=Flow.__new__(Flow); wid='6aed2d6aba9d708102891429'; f.wid=wid; f.finding=F; f.lane='sales2'; f.added=set(); f.replaced=set()
f.backup=sorted(__import__('glob').glob(f'fixes/backup/{wid}.*'))[-1]; bk=json.load(open(f.backup)); f.info=bk['info']; f.before=bk['details']; f._read()
f.publish(['No quantity of a period','Are the hours of a period','Of a period','Its lines billed by hours','What the hours of the period','Forget the period','All hours','How many lines are there to invoice?','What goes on the invoice','Make the invoice','The lines to invoice',"The first order's heading","This order's heading",'Its lines to invoice'],'Create Invoice can bill only the hours of a period: each line billed by hours takes the hours of the period that are not billed yet')
