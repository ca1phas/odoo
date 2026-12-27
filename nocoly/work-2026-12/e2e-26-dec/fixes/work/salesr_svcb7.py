"""E2E-SVC-B7: the corrected invoice keeps what Odoo's copy keeps: its repair, sales team, usual payment method and the two e-invoice texts; a line keeps its landed cost tick.   [pub]"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
W='6ad9e5b04c214f5981bdde03'; SUBW='6ad9e5c34c214f5981bddf03'; w=Sheet('Invoices'); il=Sheet('Invoice Lines'); G='6ad9e5bd4c214f5981bdde7f'
def put(f,step,sheet,names,like_rel,like_text,src):
    nid=f.id(step); d=f.d(nid); by={q['fieldId']:q for q in d['fields']}
    def ch(d):
        for n in names:
            c=sheet.c(n); m=by[sheet.c(like_rel if c['type'] in (29,36) else like_text)['controlId']]
            if c['type']==2: q={**copy.deepcopy(m),'fieldId':c['controlId'],'type':2,'fieldValue':f"${src}-{c['controlId']}$",'alias':c.get('alias') or ''}
            else: q={**copy.deepcopy(m),'fieldId':c['controlId'],'type':c['type'],'enumDefault':c.get('enumDefault') or 0,'fieldValueId':c['controlId'],'fieldValueName':c['controlName'],'fieldValueType':c['type'],'alias':c.get('alias') or ''}
            q['desc']=''; q['fieldName']=None; d['fields']=[x for x in d['fields'] if x['fieldId']!=c['controlId']]+[q]
    f.set(nid,ch); got={q['fieldId']:q for q in f.det[nid]['fields']}
    for n in names: q=got[sheet.c(n)['controlId']]; print('    ',n,'<-',q.get('nodeName') or q.get('fieldValue'),'.',q.get('fieldValueName'),q.get('type'),q.get('isClear'))
f=Flow(W,'E2E-SVC-B7','salesr'); E=['Tax Exemption Reason','Customs Form Reference Number']
put(f,'Make the new draft',w,['Repair Order','Sales Team','Preferred Payment Method',*E],'Fiscal Position','Incoterm Location',G)
for x in ('Make the customer credit note','Make the vendor credit note'): put(f,x,w,E,'Fiscal Position','Incoterm Location',G)
if 'pub' in sys.argv: f.publish(['Make the new draft','Make the customer credit note','Make the vendor credit note'],'The corrected invoice stands on its repair and keeps its sales team, usual payment method, Tax Exemption Reason and Customs Form Reference Number; a credit note keeps the last two')
else: f.drop()
g=Flow(SUBW,'E2E-SVC-B7','salesr'); st=[r['id'] for r in g.rows if r['type']==0][0]
put(g,'Copy the product line',il,['Landed Costs'],'Product','Label',st)
if 'pub' in sys.argv: g.publish(['Copy the product line'],"A line of a credit note or corrected bill keeps the Landed Costs tick")
else: g.drop()
