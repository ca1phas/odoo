import sys,json,copy,subprocess; sys.argv=['x','none']
from roles_set import *; import rl
def lst():
    l=json.loads(subprocess.run(['hap','--profile','nocoly','--json','app','role','list','-a',rl.APP],capture_output=True,text=True).stdout); l=l.get('data',l) if isinstance(l,dict) else l; return l.get('roles',l) if isinstance(l,dict) else l
L={x['name']:x for x in lst()}
if ceo.NAME not in L:
    intent=[{'worksheetId':NM['Orders'],'recordDataScope':{'read':100,'edit':0,'delete':0},'recordActions':{'add':False},'worksheetActions':{'export':False}}]
    r=subprocess.run(['hap','--profile','nocoly','--json','app','role','create-fine',rl.APP,'-n',ceo.NAME,'-d',ceo.DESC,'--worksheet-permissions',json.dumps(intent)],capture_output=True,text=True); print(r.stdout[:300],r.stderr[:300]); L={x['name']:x for x in lst()}
rid=L[ceo.NAME]['id']; rl.IDS.clear(); rl.IDS.update({k:v['id'] for k,v in L.items()}); print('role',rid,'members',len(L[ceo.NAME].get('accounts') or []))
live=json.load(open('roles_live.json')); o=rl.Role(ceo.NAME,'ROLES'); ceo_model(o.m,live); o.m['name']=ceo.NAME; o.m['description']=ceo.DESC
print(len(o.plan()),'settings'); ok=o.save('new role CEO: sees everything, approves, changes nothing (nocoly/worksheets/44-role-plan.md), asked for by Travis'); now=rl.model(rid)
g=rights(now); print('sees',sum(x[0]>0 for x in g.values()),'adds/changes',[W[i]['name'] for i,x in g.items() if x[1] or x[2]],'deletes',[W[i]['name'] for i,x in g.items() if x[3]],'pages',sum(p['checked'] for p in now['pages']),'deck',sum(v['canRead'] for v in sheet(now,NM['Operation Deck'])['views']),'members',now['userIds'])
json.dump(now,open('ceo_now.json','w'),ensure_ascii=False)
