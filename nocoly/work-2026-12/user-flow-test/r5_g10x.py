from fixlib import *
import fixlib
fn=fixlib._fn
pid=open('r5_g10.id').read().strip()
w=Sheet('Leads'); C=lambda n:w.c(n)['controlId']; N,ST,T=C('Next Activity Deadline'),C('Activity State'),C('Activity State Checked (Service)')
sch={"repeat":"daily","interval":1,"start_time":"2026-12-26 00:05"}
nodes=[{"nodeAlias":"due","nodeType":"get_multiple","name":"The opportunities whose activity is due now","config":{"worksheet":w.id,"filter":{"logic":"and","conditions":[{"field":ST,"op":"ne","value":"Overdue"},{"field":N,"op":"date_le","value":"2026-12-25"}]}}},
 {"nodeAlias":"upd","nodeType":"update_record","name":"Work out their state again","config":{"worksheetId":w.id,"target":{"node":"due"},"fields":[{"fieldId":T,"value":{"kind":"systemField","fieldId":"nowTime"}}]}}]
r=subprocess.run(['hap','--profile','nocoly','workflow','node','batch-add',pid,'-a',w.id,'--trigger-schedule',json.dumps(sch),'--nodes',json.dumps(nodes)],capture_output=True,text=True); print(r.stdout[-600:],r.stderr[-1500:])
n=fn.get_nodes(s,pid)
for r in fn.summarize_flow_nodes(n,pid)['nodes']:
    d=fn.get_node_detail(s,pid,r['id'],r['type']); d=d.get('data',d); print(r['id'],r['name'],json.dumps({k:v for k,v in d.items() if k in('executeTime','repeatType','frequency','interval','filters','fields','selectNodeId','actionId','sorts','numberFieldValue','config')},ensure_ascii=False)[:2300])
