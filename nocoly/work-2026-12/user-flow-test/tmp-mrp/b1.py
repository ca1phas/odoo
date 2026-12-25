import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from b4 import *
import fixlib as x
from fixlib import _wf
NAME='Manufacturing - A work order moved to another work center gets its minutes'
F='MRPB-B1'
if len(sys.argv)<2:
    r=subprocess.run(['hap','--profile','nocoly','workflow','create','-n',NAME,'-a',APP,'--type','worksheet','-d','When the Work Center of an open work order is changed: the expected minutes are worked out again with the times, speed and capacity of the new work center.','--json'],capture_output=True,text=True); print(r.stdout[-500:],r.stderr[-300:]); sys.exit()
W=sys.argv[1]; info=x.wf_info(W); print(info)
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced,f.info=W,F,'mrp',set(),set(),info; x.lock(W,F,'mrp')
try:
    f._read(); f.before=copy.deepcopy(f.det); ST=f.rows[0]['id']; SN='The work center of a work order was changed'
    w=Sheet('Work Orders'); st=w.c('Status'); m={o['value']:o['key'] for o in st['options'] if not o.get('isDeleted')}; print(m)
    closed=[{'value':{'key':m[k],'value':k}} for k in m if k in('Finished','Cancelled','Done')]
    if not f.added and len(f.rows)==1:
        r=f.set(ST,dict(appId=WO,appType=1,triggerId='4',assignFieldIds=[w.c('Work Center')['controlId']],name=SN,operateCondition=[[cond(ST,SN,0,1,'',w.c('Work Center'),'31'),cond(ST,SN,0,1,'',st,'2',closed),cond(ST,SN,0,1,'',w.c('Quantity'),'12',[{'value':'0'}])]]))
        print('start',r.get('triggerId'),r.get('assignFieldIds'),[(k['filedValue'],k['conditionId'],[v['value'] for v in k['conditionValues']]) for g in r['operateCondition'] for k in g])
        S='Its minutes at the new work center'
        n=f.add(ST,SUB,S,ws=WO); call=RO('6b2b2861f628c04aa3251142').d('Each work order for the new quantity')
        def su(d):
            fl=copy.deepcopy(call['fields'])
            for y in fl: y['fieldValue']=f'${ST}-6b29326260452c88e554ae6a$'
            d.update(appId=WO,appType=1,selectNodeId=ST,executeType=2,subProcessId=call['subProcessId'],subProcessName=call['subProcessName'],nextExecute=True,fields=fl,subProcessVariables=call['subProcessVariables'])
        f.set(n,su); print({k:v for k,v in f.d(n).items() if k in('selectNodeId','executeType','subProcessId','nextExecute','appType')})
    ok,t=f.check(); print(ok,t[:300])
    r=_wf.publish(s,W,True); print('published',r.get('isPublish'),json.dumps(r)[:300] if not r.get('isPublish') else '')
    i=x.wf_info(W); print(i); change_log(kind='new workflow',id=W,name=NAME,finding=F,lane='mrp',what='when the Work Center of an open work order changes, its expected minutes are worked out again (calls the sub-process Manufacturing Sub - A work order for another quantity)',before=None,after=i['version'])
except BaseException: traceback.print_exc()
finally: x.unlock(W)
