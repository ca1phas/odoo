from fixlib import *
from fixlib import _fn,_wf
P='wmslib/g1.json'; F=json.load(open(P)) if os.path.exists(P) else {}
T=ws_id('Transfer'); O=ws_id('Orders'); OL=ws_id('Order Lines'); SM=ws_id('Stock Moves'); AC=ws_id('Activities'); AT=ws_id('Activity Types'); TODO='3c69999d-1cb7-4fec-93b7-badd1d0e1c2f'
N='Sales - A delivery closed short gives the salesperson a to-do'
if 'wid' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','A delivery finished with No Backorder leaves goods undelivered: the salesperson of the order gets an activity that names the delivery and what was not sent.'],capture_output=True,text=True); print(r.stdout[:200],r.stderr[:300])
    d=json.loads(r.stdout); d=d.get('data',d); F['wid']=d.get('id') if isinstance(d,dict) else d; json.dump(F,open(P,'w'))
wid=F['wid']; f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-G1','wms',set(),set(); f.info=dict(name=N); f._read()
A={c['controlName'].strip():c for c in Sheet('Activities').controls}
CODEJS=r'''// Which lines of the order are still short after a delivery that was closed with No Backorder, in words for the salesperson.
// In: lists over the order's lines (names, ordered, delivered, left) and over the operations of the delivery (moved). Out: note ('' = nothing is missing).
function list(v) { if (v === undefined || v === null) return []; if (Array.isArray(v)) return v; var s = String(v).trim(); if (!s) return []; if (s.charAt(0) === '[') { try { var j = JSON.parse(s); return Array.isArray(j) ? j : [j]; } catch (e) {} } return [s]; }
function txt(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function num(v) { var n = Number(txt(v).replace(/,/g, '')); return isFinite(n) ? Math.round(n * 10000) / 10000 : 0; }
var names = list(input.names), ordered = list(input.ordered), delivered = list(input.delivered), left = list(input.left), moved = list(input.moved).map(txt), out = [];
for (var i = 0; i < names.length; i++) {
  if (!(num(left[i]) > 0) || moved.indexOf(txt(names[i])) < 0) continue;
  out.push(txt(names[i]) + ': ' + num(delivered[i]) + ' of ' + num(ordered[i]) + ' delivered, ' + num(left[i]) + ' not sent');
}
output = { note: out.length ? 'Delivery ' + txt(input.ref) + ' was closed without a backorder.\n' + out.join('\n') + '\nAgree with the customer what happens with the rest.' : '' };
'''
js='const F=new Function("input","let output;"+'+json.dumps(CODEJS)+'+";return output");console.log(JSON.stringify([F({ref:"D1",names:\'["Chair","Table","Desk"]\',ordered:\'["5.0000","1.0000","2"]\',delivered:\'["3.0000","0","2"]\',left:\'["2.0","1","0"]\',moved:\'["Chair","Desk"]\'}),F({names:"",moved:""}),F({ref:"D",names:\'["Chair"]\',ordered:\'["5"]\',delivered:\'[""]\',left:\'["5"]\',moved:\'["Chair"]\'})]))'
print(subprocess.run(['node','-e',js],capture_output=True,text=True))
st=next(i for i,r in f.nodes.items() if r['type']==0); S0='A delivery is finished'
def cond(n,name,ntype,act,fid,label,ftype,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'filedTypeId':ftype,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def ref(n,name,ntype,act,cid,label): return {'nodeId':n,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sureNodeId':n}
SO='6ac313b75e337edf2bf1ba17'
if len(f.nodes)==1:
    opt=lambda k,v:[{'value':{'key':k,'value':v}}]
    _fn.save_node(s,wid,st,0,{'appId':T,'appType':1,'triggerId':'2','assignFieldIds':['6ac313b75e337edf2bf1ba0a'],'returns':[],'operateCondition':[[cond(st,S0,0,'','6ac313b75e337edf2bf1ba0a','Status',11,'9',opt('6b909437-554e-4490-8b79-f6f936c9ce72','Done')),cond(st,S0,0,'','6ac5bb675e337edf2bf1f6d5','Backorder Choice',11,'9',opt('67904295-9da0-5a9b-813a-37d286816907','No Backorder')),cond(st,S0,0,'',SO,'Sales Order',29,'31',en=1)]]},name=S0); f._read()
    p=f.add(st,DELAY,'The delivered quantities of the order come first',action='301'); f.set(p,lambda d:d['secondFieldValue'].update(fieldValue='50'))
    def find(after,name,ws,conds):
        n=f.add(after,SEARCH,name,action='406',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[conds(n)]}],'executeType':2}); return n
    def many(after,name,ws,conds):
        n=f.add(after,MANY,name,action='400',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'400','filters':[{'spliceType':1,'conditions':[conds(n)]}],'numberFieldValue':{'fieldValue':'100'},'executeType':2}); return n
    o=find(p,'Its order',O,lambda n:[cond(n,'Its order',7,'406','rowid','Record ID',2,'1',[ref(st,S0,0,'',SO,'Sales Order')])])
    t=find(o,'The activity type To-Do',AT,lambda n:[cond(n,'The activity type To-Do',7,'406','rowid','Record ID',2,'1',[{'value':TODO}])])
    m=many(t,'What the delivery was for',SM,lambda n:[cond(n,'What the delivery was for',13,'400','6ac327555e337edf2bf1bf5c','Transfer',29,'33',[ref(st,S0,0,'','rowid','Record ID')],1)])
    l=many(m,'The lines of the order',OL,lambda n:[cond(n,'The lines of the order',13,'400','6ab0c740e43d174ab37535b1','Orders',29,'33',[ref(o,'Its order',7,'406','rowid','Record ID')],1)])
    c=f.add(l,CODE,'What was not sent',{'inputDatas':[{'name':'ref','value':f'${st}-6ac313b75e337edf2bf1ba04$'},{'name':'names','value':f'${l}-6ab953a2e54d2a34fa4ee1e0$'},{'name':'ordered','value':f'${l}-6ab0c864e43d174ab37535fb$'},{'name':'delivered','value':f'${l}-6ab0c864e43d174ab37535fd$'},{'name':'left','value':f'${l}-6ab380817d58b0f4498fde44$'},{'name':'moved','value':f'${m}-6b29f80bee32e0febcefadb6$'}],'code':CODEJS,'maxRetries':1},action='102')
    f.results(c,{'names':'["Chair"]','ordered':'["5"]','delivered':'["3"]','left':'["2"]','moved':'["Chair"]','ref':'X'}); f._read()
    F.update(st=st,o=o,t=t,m=m,l=l,c=c); json.dump(F,open(P,'w'))
f.show(); print([ (x.get('controlId'),x.get('controlName'),x.get('type')) for x in _fn.get_node_detail(s,wid,F['c'],CODE).get('controls') or _fn.get_node_detail(s,wid,F['c'],CODE).get('data',{}).get('controls') or []])
