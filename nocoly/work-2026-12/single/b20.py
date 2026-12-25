import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _wf
W='6b2acdedbecccd95cfc6a959'; CU,SO='6b201cbbe65be97d24838930','6b2b297260452c88e5560594'
ADD=['6b201ce0a7d279fdd1be7078','6b2b3c2afde3866cd8d41ebe']
def cfg(): return json.loads(subprocess.run(['hap','--profile','nocoly','workflow','config-get',W],capture_output=True,text=True).stdout)
f=Flow(W,'PRJ-B20','sales')
def ch(d):
    ex=[x for x in d['fields'] if x['fieldId']=='6b201dcda62994a5e39a4782'][0]; pj=[x for x in d['fields'] if x['fieldId']=='6b201cbbe65be97d24838926'][0]
    for x in d['fields']:
        if x['fieldId'] in (CU,SO):
            for k in ('nodeId','nodeName','nodeTypeId','nodeActionId','nodeAppType','nodeAppId','sureNodeId','fieldValueType','sourceType','isSourceApp'):
                if k in pj: x[k]=copy.deepcopy(pj[k])
            x['fieldValueId']=x['fieldId']; x['fieldValue']=''; x['fieldValueName']='Customer' if x['fieldId']==CU else 'Sales Order Item'; x['isClear']=False
try:
    f.set('Make the task',ch); f.set('The same sub-tasks',ch)
    c0=cfg(); json.dump(c0,open(f'{FIX}/backup/{W}.config.json','w'),ensure_ascii=False)
    c=copy.deepcopy(c0); c['processIds']=c0['processIds']+[i for i in ADD if i not in c0['processIds']]; c.pop('processNames',None)
    r=subprocess.run(['hap','--profile','nocoly','workflow','config-set',W,'-c',json.dumps(c,ensure_ascii=False)],capture_output=True,text=True); print('config',(r.stdout+r.stderr)[:200])
    c1=cfg(); print({k:(str(c0[k])[:80],str(c1.get(k))[:200]) for k in c0 if c0[k]!=c1.get(k)})
    assert set(ADD)<=set(c1['processIds'])
    print(f.publish(['Make the task','The same sub-tasks'],'the new task and its sub-tasks take the customer and the order line; the two workflows that fill them from the project start too'))
    print([p['name'] for p in cfg()['processNames']])
except BaseException as e:
    print('ERR',repr(e)); f.drop()
