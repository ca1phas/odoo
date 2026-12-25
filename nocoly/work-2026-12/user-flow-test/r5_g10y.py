from fixlib import *
import fixlib
fn=fixlib._fn
pid=open('r5_g10.id').read().strip(); w=Sheet('Leads'); C=lambda n:w.c(n)['controlId']; N,ST=C('Next Activity Deadline'),C('Activity State')
raw=fn.get_nodes(s,pid); g=[r for r in fn.summarize_flow_nodes(raw,pid)['nodes'] if r['name'].startswith('The opportunities')][0]
d=fn.get_node_detail(s,pid,g['id'],13); d=fixlib._clean(d.get('data',d))
base={"nodeId":g['id'],"nodeName":g['name'],"nodeType":13,"appType":1,"actionId":"400","sourceType":0}
now_={"nodeId":"5d39140d381d42d20db0c4da","nodeName":"System","nodeType":100,"appType":100,"controlId":"nowTime","controlName":"Current time","sourceType":0,"value":None,"type":16}
d['filters']=[{"spliceType":1,"conditions":[[
 {**base,"filedId":ST,"filedValue":"Activity State","filedTypeId":int(sys.argv[2]) if len(sys.argv)>2 else 53,"enumDefault":0,"conditionId":"2","conditionValues":[{"value":"Overdue"}]},
 {**base,"filedId":N,"filedValue":"Next Activity Deadline","filedTypeId":int(sys.argv[1]) if len(sys.argv)>1 else 37,"enumDefault":3,"conditionId":"42","conditionValues":[now_]}]]}]
fn.save_node(s,pid,g['id'],13,{k:v for k,v in d.items() if k!='name'},name=g['name'])
x=fn.get_node_detail(s,pid,g['id'],13); x=x.get('data',x); print(json.dumps(x['filters'],ensure_ascii=False)[:2500])
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',pid,'-a',APP],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-300:])
