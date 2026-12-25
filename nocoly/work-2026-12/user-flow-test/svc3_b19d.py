from fixlib import *
F=json.load(open('svc3_b19.json')); OWN=F['Its own record (Service)']; ISC=F['Is a copy (Service)']; PR=ws_id('Projects')
wid=open('svc3_b19.id').read().strip()
r=subprocess.run(['hap','--profile','nocoly','workflow','publish',wid],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-300:]); i=wf_info(wid); print(i)
change_log(kind='new workflow',id=wid,name=i['name'],finding='PRJ-B19',lane='service',what='a project made with Copy: own analytic account, no dates, order or progress; hands over to the template workflow for tasks and milestones',before=None)
w=Sheet('Projects','PRJ-B19','service'); r=w.rule('Template, when the project was made from one')
g=r['filters'][0]['groupFilters']; n=copy.deepcopy(g[0]); n.update(controlId=ISC,dataType=36,filterType=6,value='1',values=['1']); g.append(n); w.save_rule(r,'Template is not shown on a project made with Copy')
print([(x['controlId'][-4:],x['filterType'],x['values'],x['spliceType']) for x in w.rule('Template, when the project was made from one')['filters'][0]['groupFilters']])
