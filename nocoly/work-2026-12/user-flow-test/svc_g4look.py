from fixlib import *
w=Sheet('Activities')
for n in ['About','Task','Document','Kind','Task Title','Status','Assigned To ','Active','Source Plan Launch','Auth Owner','Done Date','Due Date']:
    c={k:v for k,v in w.c(n).items() if v not in (None,'',[],{},False)}
    for k in ('relationControls','sourceControl','lastEditTime'): c.pop(k,None)
    print(json.dumps(c,ensure_ascii=False)[:1700],'\n')
print('RULES')
for r in w.rules():
    print(r['ruleId'],r['type'],r['name'],'OFF' if r.get('disabled') else '', len(r['ruleItems']))
