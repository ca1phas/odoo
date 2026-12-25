import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
OL=ws_id('Order Lines'); O=ws_id('Orders'); DP='6b2a9d4abb0a1fd6d9c223cf'; ST='6ab0a847e54d2a34fa4e7b96'
SO='df9b6145-8288-489c-b823-e572fd22a5cb'
hap=lambda *a: subprocess.run(['hap','--profile','nocoly',*a],capture_output=True,text=True)
r=hap('--json','workflow','create','-a',APP,'--type','worksheet','-n','Sales - A copied order leaves the old down payments behind','-d','When a confirmed order is made again with Recreate, the Down Payments heading and its lines are taken off the new quotation. They belong to the invoices of the first order.')
print(r.stdout[:300],r.stderr[:300]); d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') if isinstance(d,dict) else d; print('WID',wid)
open('work-sales/dpwf.id','w').write(wid)
start=_fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes'][0]['id']
nodes=[{"nodeAlias":"order","nodeType":"get_single","name":"Its order","config":{"worksheetId":O,"ifEmpty":"continue","filter":{"logic":"and","items":[{"node":"order","field":"rowid","op":"eq","value":{"kind":"field","node":"trigger","fieldId":"6ab0c740e43d174ab37535b1"}}]}}}]
r=hap('workflow','node','batch-add',wid,'-a',OL,'--trigger-worksheet',OL,'--trigger-event','create','--trigger-filter',json.dumps({"logic":"and","items":[{"node":"trigger","field":DP,"op":"eq","value":"1"}]}),'--nodes',json.dumps(nodes))
print(r.stdout[-900:],r.stderr[-900:])
