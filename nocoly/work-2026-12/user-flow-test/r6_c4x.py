exec(open('r6_c1.py').read().split("fid=str(")[0])
P='6b2af44e234ba14d93ba6ede'; INVS=ws_id('Invoices'); RES='6b2aa763bb0a1fd6d9c225d2'; BAL='6b1520cf6833155b66a4140a'; C='6b1520c66833155b66a413e8'; D='6b1520c66833155b66a413e7'
cust,vend=('CI','SR','CC'),('VB','PR','VC')
data=lambda r:[(v['x'],v['v']) for m in (r.get('map') or []) for v in m['value']] or r.get('map') or str(r)[:200]
def get(r): return s.report_call('report/getData',{'reportId':r,'version':'6.5','reload':True})
PLAN=[('6b2af4621e8c1bff625c0452',JI,cust,{'controlId':BAL,'controlName':'Balance','controlType':31,'dataSource':f'${D}$-${C}$'},'What was invoiced to customers in the last twelve months, with tax: invoices and receipts less credit notes.'),
('6b2af4661e8c1bff625c0453',JI,vend,{'f':f'${C}-1$-${D}-1$','controlName':'Billed'},'What vendors billed in the last twelve months, with tax: bills and receipts less credit notes.'),
('6b2af4531e8c1bff625c044b',INVS,cust,{'controlId':RES,'controlName':'Residual (MYR)','controlType':37,'dataSource':''},'What customers still owe on confirmed invoices, less the open credit notes, in ringgit.'),
('6b2af4551e8c1bff625c044c',INVS,cust,{'controlId':RES,'controlName':'Residual (MYR)','controlType':37,'dataSource':''},None),
('6b2af456edbe0c4353958de1',INVS,vend,{'f':f'0-${RES}-1$','controlName':'Amount due'},'What is still owed to vendors on confirmed bills, less the open credit notes, in ringgit.'),
('6b2af4571e8c1bff625c044d',INVS,vend,{'f':f'0-${RES}-1$','controlName':'Amount due'},None)]
def new(o,types,m):
  o=copy.deepcopy(o); old=o['yaxisList'][0]['controlId']; m=dict(m); f=m.pop('f',None)
  if f: m.update(controlId=str(uuid.uuid4()),controlType=10000001,dataSource=f)
  nid=m['controlId']; keep=o['filter']; ys=o['yaxisList']
  x={k:json.loads(json.dumps(o[k]).replace(old,nid)) for k in('displaySetup','sorts','summary','style','xaxes','split','yaxisList') if o.get(k) is not None}
  x['yaxisList'][0].update(m); x['formulas']=[{**m,'type':10000001,'dot':2}] if f else []
  fl=copy.deepcopy(keep); fl.pop('conditions',None); fl['filterId']=''; it=fl.pop('filterControls')
  t=[i for i in it if i['controlId'] in('6b15225ee65be97d24815ec8','6aa9f847e54d2a34fa4dfeee')]; assert len(t)==1; t[0]['values']=[DT[k] for k in types]; fl['items']=it; x['filter']=fl; return x
if __name__=='__main__':
  import os
  dry='--go' not in sys.argv
  for rid,ws,ty,m,desc in PLAN:
    p=f'fixes/backup/chart.{rid}.json'; o=ch.get_chart(s,rid,page_id=P); o=o.get('data',o)
    if not os.path.exists(p): json.dump(o,open(p,'w'),ensure_ascii=False)
    b=data(get(rid)); x=new(o,ty,m); x['desc']=desc or o['desc']
    tgt='6b2e3110edbe0c4353a97285' if dry and ws==JI else rid
    if dry and ws!=JI: print(o['name'],'before',b); continue
    ch.save_chart(s,report_id=tgt,app_id=ws,name=o['name'] if not dry else 'TEST UAT FIN billed',report_type=o['reportType'],extra=x,worksheet_id=ws,owner_app_id=APP)
    print(o['name'],'before',b,'\n   after',data(get(tgt)))
    if not dry:
      n=ch.get_chart(s,rid,page_id=P); n=n.get('data',n); from fixlib import _keys
      print('   ',[k[:110] for k in _keys({k:v for k,v in o.items() if k not in('filter','createdDate','account')},{k:v for k,v in n.items() if k not in('filter','createdDate','account')})][:9])
      change_log(kind='chart',id=rid,name='Accounting Dashboard › '+o['name'],finding='FINB-G2',lane='finance',what='credit notes taken off, receipts counted',before=p,backup=os.path.basename(p))
