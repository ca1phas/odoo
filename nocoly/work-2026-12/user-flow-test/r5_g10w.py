from fixlib import *
import fixlib
fn=fixlib._fn
w=Sheet('Leads'); C=lambda n:w.c(n)['controlId']; N,ST,T=C('Next Activity Deadline'),C('Activity State'),C('Activity State Checked (Service)')
if len(sys.argv)<2:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','scheduled','-n','CRM - The state of planned activities each night','-d','Every night: opportunities whose planned activity is due today or is late now show it in Activity State.'],capture_output=True,text=True); print(r.stdout[:400],r.stderr[:300])
    j=json.loads(r.stdout); pid=j.get('id') or j.get('data',{}).get('id') or j.get('processId'); print(pid); open('r5_g10.id','w').write(pid)
    sch={"repeat":"daily","interval":1,"start_time":"2026-12-26 00:05"}
    nodes=[{"nodeAlias":"due","nodeType":"get_records","name":"The opportunities whose activity is due now","config":{"worksheetId":w.id,"filters":{"logic":"and","conditions":[{"field":ST,"op":"ne","value":"Overdue"}]}}}]
    r=subprocess.run(['hap','--profile','nocoly','workflow','node','batch-add',pid,'-a',w.id,'--trigger-schedule',json.dumps(sch),'--nodes',json.dumps(nodes)],capture_output=True,text=True); print(r.stdout[-900:],r.stderr[-1200:])
    change_log(kind='workflow',id=pid,name='CRM - The state of planned activities each night',finding='CRM-G10',lane='crm',what='new workflow',before=None)
print(open('r5_g10.id').read())
