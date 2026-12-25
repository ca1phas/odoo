"""helpers to build steps; names of steps and fields come from the live objects"""
from fixlib import *
from fixlib import _fn,_wf,_clean
import subprocess
TR='6ac303825e337edf2bf1b7b4'; SM='6ac3228d6f62fbbb4fe6e613'; SML='6ac323960e590eb436fe2dd9'
NOW_='6b2e82623c113f177064686d'; SINCE='6b2e82623c113f177064686e'; RUN='6b2bb3feee32e0febcf2c42f'; TSTATUS='6ac313b75e337edf2bf1ba0a'
SYS='5d39140d381d42d20db0c4da'; PAR='6038a1cbf18158039fb40e68'
def mk(wid,finding='WMSB-B7',lane='wmsb'):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,finding,lane,set(),set(); f.info=dict(name=''); f._read(); return f
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0,at=1): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':at,'actionId':act,'filedId':fid,'filedValue':label,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def ref(n,name,nt,act,cid,label,at=1): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':at,'actionId':act,'controlId':cid,'controlName':label,'sureNodeId':n}
def sysref(cid,label): return ref(SYS,'System',100,'',cid,label,100)
def parref(cid,label): return ref(PAR,'This process parameter',100,'',cid,label,102)
def const(v): return {'nodeId':'','nodeName':'','nodeType':None,'appType':None,'actionId':'','controlId':'','controlName':'','value':v}
