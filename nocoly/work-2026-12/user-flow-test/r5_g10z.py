from fixlib import *
import fixlib
fn=fixlib._fn; pid=open('r5_g10.id').read().strip()
raw=fn.get_nodes(s,pid); R=fn.summarize_flow_nodes(raw,pid)['nodes']; st=[r for r in R if r['type']==0][0]['id']; g=[r for r in R if r['type']==13][0]
if not [r for r in R if r['name']=='The same time tomorrow']:
    r=subprocess.run(['hap','--profile','nocoly','workflow','node','batch-add',pid,'--after',st,'--nodes',json.dumps([{"nodeAlias":"tm","nodeType":"compute","name":"The same time tomorrow","config":{"formula":"+1d","output_type":"datetime"}}])],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-600:])
R=fn.summarize_flow_nodes(fn.get_nodes(s,pid),pid)['nodes']; t=[r for r in R if r['name']=='The same time tomorrow'][0]
x=fn.get_node_detail(s,pid,t['id'],t['type']); x=x.get('data',x); print({k:v for k,v in x.items() if k in('actionId','formulaValue','fieldValue','outUnit','number','unit','controls','nodeName','fieldControlId')})
d=fn.get_node_detail(s,pid,g['id'],13); d=fixlib._clean(d.get('data',d)); c=d['filters'][0]['conditions'][0][1]
c['conditionId']='17'; c['conditionValues']=[{"nodeId":t['id'],"nodeName":t['name'],"nodeType":9,"appType":100 if 0 else 1,"actionId":x.get('actionId'),"controlId":(x.get('controls') or [{}])[0].get('controlId') or 'date_fx_id',"controlName":"Result","sourceType":0}]
fn.save_node(s,pid,g['id'],13,{k:v for k,v in d.items() if k!='name'},name=g['name'])
x=fn.get_node_detail(s,pid,g['id'],13); x=x.get('data',x); print([[(c['filedValue'],c['conditionId'],c['conditionValues']) for c in b] for b in x['filters'][0]['conditions']])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',pid,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-300:])
for r in fn.summarize_flow_nodes(fn.get_nodes(s,pid),pid)['nodes']: print(r['name'],r['id'])
