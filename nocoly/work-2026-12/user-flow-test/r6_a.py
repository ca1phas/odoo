from fixlib import *
L=Sheet('Invoice Lines'); src=L.c('6aaa2c18e43d174ab3749df4'); w=Sheet('Analytic Distributions','FIN-B14','finance'); INV='6b2930ad4c38d63d3e7e45e5'; N='Invoice Status (Service)'
if not any(c['controlName']==N for c in w.controls):
  c={k:copy.deepcopy(v) for k,v in src.items() if k not in('controlId','relationControls','sourceControl','deleteTime','lastEditTime')}; c.update(controlName=N,dataSource=f'${INV}$',alias='',fieldPermission='011',desc='',hint='',row=9999,col=0,sectionId='')
  w.add([c],'the status of the invoice, to close the share with it')
i=w.c(N)['controlId']
w.change({i:{'strDefault':'10'}},'fill the older shares, 1 of 2'); w.change({i:{'strDefault':'00'}},'fill the older shares, 2 of 2')
r=json.loads(json.dumps(L.rule('A line of a posted or cancelled document is closed for editing')).replace('6aaa2c18e43d174ab3749df4',i)); r['ruleId']=''; r['name']='A share of a posted or cancelled document is closed for editing'
k=r['ruleItems'][0]['controls'][0]; r['ruleItems'][0]['controls']=[{**k,'controlId':x} for x in(INV,'6b292ebebb0a1fd6d9c1206e','6b292ebebb0a1fd6d9c12070','6b292ebebb0a1fd6d9c12072')]
w.save_rule(r,'closed like its document'); print(i)
