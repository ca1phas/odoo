from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref,branch
F='PRJ-B11'; PQ='6b2e356360452c88e55a58fb'; HF='6b2e3566ee32e0febcf5296b'; HT='6b2e3566ee32e0febcf5296c'; H='6b20095c6833155b66a63998'
g=Flow('6ab2d7f5789584ded345986f',F,'sales2')
try:
    st=next(i for i,r in g.nodes.items() if r['type']==START)
    def ch(d):
        a="var q = parseFloat(String(input.qty || '').replace(/[^0-9.eE\\-]/g, '')) || 0;"; assert d['code'].count(a)==1
        d['code']=d['code'].replace(a,"var part = String(input.period === undefined || input.period === null ? '' : input.period).trim();      // what the hours of the chosen Timesheets Period make on it (PRJ-B11); empty: all that is left\nvar q = parseFloat(String(part === '' || part === 'null' ? input.qty || '' : part).replace(/[^0-9.eE\\-]/g, '')) || 0;")
        d['inputDatas'].append({'name':'period','value':f'${st}-{PQ}$'})
    g.set('Its quantity on the document',ch); print(g.code('Its quantity on the document')); g.publish(['Its quantity on the document'],'a line of hours takes the quantity of the chosen period when there is one')
except BaseException:
    import traceback; traceback.print_exc(); g.drop()
h=Flow('6b2b3d48fde3866cd8d7407a',F,'sales2')
try:
    h.used={i for i,r in h.nodes.items() if r['type']==PATH}; doc=h.id('The document'); st=next(i for i,r in h.nodes.items() if r['type']==START); y=h.id('Yes'); old=h.id('Its hours not billed yet are on this invoice')
    # after the present step: a branch would come too late, so the present step gets two date conditions that only count when the invoice has a period
    d=h.d(old); conds=d['filters'][0]['conditions'][0]; print(len(conds))
    b=h.add(y,BRANCH,'Was it made for the hours of a period?',extra={'gatewayType':2}); h.show()
except BaseException:
    import traceback; traceback.print_exc(); h.drop()
