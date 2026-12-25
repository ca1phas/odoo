from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref,branch
F='PRJ-B11'; O='6ab09897e43d174ab3752d7b'; L='6ab0c740e43d174ab37535b2'; H='6b20095c6833155b66a63998'
ORD='6ab0c740e43d174ab37535b1'; PQ='6b2e356360452c88e55a58fb'; S='6b2e3561bb0a1fd6d9c6ec30'; E_='6b2e3561bb0a1fd6d9c6ec31'
sub=open('work-sales2-b11.id').read()
f=N.mk(sub,F); st=next(i for i,r in f.nodes.items() if r['type']==START); lock(sub,F,'sales2')
def search(after,name,ws,conds):
    q=f.add(after,SEARCH,name,action='406',ws=ws); f.set(q,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[[cond(q,7,*x,'406') for x in conds]]}],'executeType':2}); return q
ln=f.id('The order line') if len(f.nodes)>1 else search(st,'The order line',L,[('rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')])])
od=f.id('Its order') if len(f.nodes)>2 else search(ln,'Its order',O,[('rowid','Record ID',2,'1',[ref(ln,7,ORD,'Orders','406')])])
c=next((i for i,r in f.nodes.items() if r['name'].startswith('Its hours of')),None) or f.add(od,FORMULA,'Its hours of the period, not billed yet',action='107',ws=H)
def k(*x,**e): return {**cond(c,9,*x,'107'),**e}
f.set(c,{'appId':H,'appType':1,'actionId':'107','execute':True,'reportControlId':'6b20095da62994a5e39a410c','reportType':3,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[
  k('6b2b297a60452c88e55605be','Sales Order Item',29,'33',[ref(ln,7,'rowid','Record ID','406')]),
  k('6b2b297a60452c88e55605c2','Billable Type',11,'1',[{'value':{'key':'9a8714d1-dc38-54d9-9766-830cd05001fb','value':'Timesheets (Time & Materials)'}}]),
  k('6b2b297a60452c88e55605c3','Billed On',29,'32',[]),
  k('6b20095da62994a5e39a4108','Date',15,'40',[ref(od,7,S,'Timesheets Period: Start Date','406')]),
  k('6b20095da62994a5e39a4108','Date',15,'42',[ref(od,7,E_,'Timesheets Period: End Date','406')])]]}]})
w=f.add(c,CODE,'What they make on the line',action='102')
f.set(w,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in (('hours',f'${c}-number_fx_id$'),('factor',f'${ln}-6abd25325e337edf2bf15973$'),('delivered',f'${ln}-6ab0c864e43d174ab37535fd$'),('invoiced',f'${ln}-6ab0c864e43d174ab37535fc$'))],'code':"""// The hours of the chosen period in the unit of the order line (two decimals, half up), and never more than what is left to invoice on it.
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/[^0-9.eE+-]/g, '')); return isNaN(n) ? 0 : n; }
var made = Math.floor(Math.max(0, num(input.hours)) / (num(input.factor) > 0 ? num(input.factor) : 1) * 100 + 0.5 + 1e-7) / 100;
output = { quantity: Math.max(0, Math.min(made, num(input.delivered) - num(input.invoiced))).toFixed(2) };"""})
f.results(w,{'hours':'12','factor':'8','delivered':'3','invoiced':'1'}); f._read()
u=f.add(w,ACTION,'This is what is invoiced now',action='2',ws=L)
f.set(u,{'appId':L,'appType':1,'actionId':'2','selectNodeId':ln,'executeType':0,'fields':[{'fieldId':PQ,'type':6,'fieldValue':f'${w}-quantity$'}]})
_wf.rename_process(s,sub,'Sales Sub - The hours of a period on an order line') if 0 else None
f.show(); print(f.check())
for i in (c,u): print(json.dumps(f.d(i))[:2600])
