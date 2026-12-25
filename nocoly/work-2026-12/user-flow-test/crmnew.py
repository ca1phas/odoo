from fixlib import *
from fixlib import _fn,_wf
import pickle
def newflow(name,desc,finding,start):
    r=subprocess.run(['hap','--profile','nocoly','workflow','create','-n',name,'-a',APP,'--type','worksheet','-d',desc,'--json'],capture_output=True,text=True)
    if r.returncode: raise Stop(r.stdout+r.stderr)
    d=json.loads(r.stdout); wid=d.get('id') or d.get('processId') or d['data']['id']; say('created',wid)
    lock(wid,finding,'crm'); f=mk(wid,finding); st=next(i for i,x in f.nodes.items() if x['type']==START)
    _fn.save_node(s,wid,st,START,{'returns':[],'appType':1,**start},name=start.get('name') or 'Start'); f._read(); f.st=st
    d=f.det[st]; say('start',{k:d.get(k) for k in('appId','triggerId','assignFieldIds')},json.dumps(d.get('operateCondition'))[:600]); return f
def mk(wid,finding):
    f=Flow.__new__(Flow); f.wid=wid; f.finding=finding; f.lane='crm'; f.info=wf_info(wid); f.before={}; f.added=set(); f.replaced=set(); f.backup='new'; f._read(); return f
def cond(node,ntype,fid,fname,ftype,cid,vals=(),action='',enum=0,sheet=1):
    return {'nodeId':node,'nodeType':ntype,'appType':1,'actionId':action,'filedId':fid,'filedValue':fname,'sourceType':0,'filedTypeId':ftype,'enumDefault':enum,'conditionId':cid,'conditionValues':list(vals)}
def ref(node,ntype,cid,cname,action=''): return {'nodeId':node,'nodeType':ntype,'appType':1,'actionId':action,'controlId':cid,'controlName':cname,'sourceType':0}
