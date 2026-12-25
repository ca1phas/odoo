import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Employee Versions','HR-B10','hr'); i=lambda n:w.c(n)['controlId']; W=w.id
E_,D,CS,CE,A,TX=[i(n) for n in('Employee','Effective Date','Contract Start Date','Contract End Date','Active','Contract dates text')]
def q(cid,typ,ft,dyn=None,val='',er=0,dr=0):
    return {"controlId":cid,"dataType":typ,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":dr,"value":val,"values":[val] if val else [],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[{"rcid":"","cid":dyn,"staticValue":"","isAsync":False,"type":0}] if dyn else [],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":er}
def grp(l): return {**q("",1,0),"spliceType":2,"isGroup":True,"groupFilters":l}
base=lambda:[q(E_,29,24,E_,er=3),q(A,36,2,val="1"),q("rowid",2,6,"current-rowid")]
day=base()+[q(D,15,37,D,er=3,dr=3)]
run=lambda last:base()+[q(CS,15,8),q(CS,15,38,CS,er=3,dr=3),q(CS,15,36,CE,er=1,dr=3),last]
over=[grp(run(q(CE,15,7))),grp(run(q(CE,15,34,CS,er=3,dr=3)))]
hint='Filled in while the form is open. The check on this sheet uses it.'
new=[dict(controlName=n,alias=a,type=2,enumDefault=2,fieldPermission='011',row=8,col=k,size=6,desc=hint,hint=hint,advancedSetting={'sorttype':'zh','analysislink':'1'}) for k,(n,a) in enumerate((('Version of the Same Day (Service)','x_hr__same_day'),('Contract Running Beside It (Service)','x_hr__contract_overlap')))]
have=[c['controlName'] for c in w.controls]
if new[0]['controlName'] not in have: w.add(new,'helpers for the checks on versions')
w.load(); ch={}
for f,items in((new[0]['controlName'],day),(new[1]['controlName'],over)):
    cid=i(f); r=s.api_call('Worksheet','SaveQuery',{'id':'','worksheetId':W,'controlId':cid,'controlType':2,'sourceId':W,'sourceType':1,'items':items,'configs':[{'cid':cid,'subCid':TX,'pid':''}],'moreType':0,'recordsNotFound':0,'moreSort':[],'queryCount':0,'resultType':0,'eventType':0})
    r=r.get('data',r); qid=r['id']; print(f,cid,'query',qid); change_log(kind='query',id=qid,name=f,finding='HR-B10',lane='hr',what='new lookup query',before='')
    ch[f]={'advancedSetting':{'defaulttype':'2','dynamicsrc':json.dumps({'id':qid,'sourceId':W})}}
w.change(ch,'filled by a query while the form is open')
t=copy.deepcopy(w.rule('A contract that ends')); g0=t['filters'][0]; k0=g0['groupFilters'][0]
def k(cid,typ,ft,val=''):
    x=copy.deepcopy(k0); x.update(controlId=cid,dataType=typ,filterType=ft,value=val,values=[val] if val else []); return x
for name,helper,target,msg in(('One active version per employee and day',new[0]['controlName'],D,'An employee cannot have multiple active versions sharing the same effective date.'),
  ('Contracts of an employee do not overlap',new[1]['controlName'],CS,"This employee already has a contract running during the selected period. Change the start date so that it doesn't overlap with the existing contract, or give the existing contract an end date first.")):
    g=copy.deepcopy(g0); g['groupFilters']=[k(A,36,2,'1'),k(i(helper),2,8)]
    if target==CS: g['groupFilters'].append(k(CS,15,8))
    it=copy.deepcopy(t['ruleItems'][0]); it['message']=msg; c=copy.deepcopy(it['controls'][0]); c['controlId']=target; it['controls']=[c]
    print(name,w.save_rule({'name':name,'type':1,'checkType':1,'hintType':0,'filters':[g],'ruleItems':[it]},'new check'))
r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':W}); r=r.get('data',r)
for x in r['queries']: print(x['controlId'],len(x['items']),x['configs'])
