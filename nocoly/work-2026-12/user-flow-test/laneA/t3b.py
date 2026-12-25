from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn, workflow_node_dsl as D
from act import F,W as AW
wid=open('laneA/t3.id').read().strip(); f=reopen(wid,'CRM-B8')
try:
    print(str(D.configure_date_trigger(s,wid,f.st,AW.id,F['RT'],offset_type='on',offset_number=0,offset_unit='minute'))[:200])
    f._read(); x=f.det[f.st]; print({k:v for k,v in x.items() if v not in (None,'',[],{},False)})
    c=codestep(f,f.st,'Note the time',{'name':f'${f.st}-{F["Summary"]}$','start':f'${f.st}-{F["Meeting Start"]}$','rt':f'${f.st}-{F["RT"]}$'},"output={t:JSON.stringify(input)};",{'name':'a','start':'b','rt':'c'})
    b=f.add(c,BRANCH,'Is it one of the trial?',extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['type']==PATH]
    cc=[[cond(f.st,0,F['Summary'],'Summary',2,'5',[{'value':'TEST UAT CRM B8 trial'}])]]
    f.set(p[0],lambda d:d.update(name='Yes',operateCondition=cc,conditions=cc)); f.set(p[1],lambda d:d.update(name='No'))
    u=f.add(p[0],ACTION,'Note it',action='2',ws=AW.id)
    f.set(u,{'appId':AW.id,'appType':1,'actionId':'2','selectNodeId':f.st,'executeType':0,'fields':[{'fieldId':F['Notes'],'type':2,'fieldValue':f'${c}-t$'}]})
    f.show(); pub(f)
except BaseException as e: import traceback; traceback.print_exc(); unlock(wid)
