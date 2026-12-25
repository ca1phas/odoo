import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
OL=ws_id('Order Lines'); O=ws_id('Orders'); DP='6b2a9d4abb0a1fd6d9c223cf'; ST='6ab0a847e54d2a34fa4e7b96'; QT='e43e8565-506a-47c9-9883-29aabeded2c0'
hap=lambda *a: subprocess.run(['hap','--profile','nocoly',*a],capture_output=True,text=True)
wid=open('work-sales/dpwf.id').read()
f=lambda n,fid,op,v=None: {k:x for k,x in {"node":n,"field":fid,"op":op,"value":v}.items() if x is not None}
nodes=[{"nodeAlias":"order","nodeType":"get_single","name":"Its order","config":{"worksheetId":O,"ifEmpty":"continue","filter":{"logic":"and","items":[{"node":"order","field":"rowid","type":2,"op":"eq","value":{"kind":"field","node":"trigger","fieldId":"6ab0c740e43d174ab37535b1"}}]}}},
 {"nodeAlias":"b","nodeType":"branch","name":"Is it still a quotation?","config":{"mode":"exclusive","paths":[
   {"alias":"yes","name":"Yes, a copy","condition":{"logic":"and","items":[f("order",ST,"eq",QT)]},"nodes":[{"nodeAlias":"del","nodeType":"delete_record","name":"The old down payment line goes","config":{"target":"trigger"}}]},
   {"alias":"no","name":"No, a down payment of this order","nodes":[]}]}}]
r=hap('workflow','node','batch-add',wid,'-a',OL,'--trigger-worksheet',OL,'--trigger-event','create','--trigger-filter',json.dumps({"logic":"and","items":[f("trigger",DP,"checked")]}),'--nodes',json.dumps(nodes))
print(r.stdout[-900:],r.stderr[-900:])
