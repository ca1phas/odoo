"""Roles, one at a time: Role(name,finding) -> .sheet(ws) .page(name) -> save(). Locks, backs up, saves, reads back, compares every cell."""
import sys, json, copy, time, os
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import role as R_
def all_roles():
    r=R_.get_roles(s,APP) if hasattr(R_,'get_roles') else None
    return r
def model(rid): return R_.get_role_detail(s,APP,rid)
IDS={}
def ids():
    if not IDS:
        for x in json.load(open(UAT+'/work_master/rolelist.json')): IDS[x['name']]=x['roleId']
    return IDS
def flat(m):
    out={}
    for k,v in m.items():
        if k not in('sheets','pages'): out[(k,)]=json.dumps(v,sort_keys=True,ensure_ascii=False)
    for sh in m['sheets']:
        for k,v in sh.items():
            if k=='views':
                for x in v:
                    for a,b in x.items(): out[(sh['sheetName'],'view',x['viewName']+'#'+x['viewId'][-4:],a)]=b
            elif k in('fields','userFileds'):
                for x in v:
                    for a,b in x.items(): out[(sh['sheetName'],k,(x.get('fieldName') or x.get('name') or '')+'#'+(x.get('fieldId') or x.get('id') or '')[-6:],a)]=b
            elif k=='unableCustomButtons': out[(sh['sheetName'],k)]=sorted(json.dumps(x,sort_keys=True) for x in v)
            else: out[(sh['sheetName'],k)]=json.dumps(v,sort_keys=True)
    for p in m['pages']:
        for a,b in p.items(): out[('page',p['name'],a)]=b
    return out
def diff(a,b):
    a,b=flat(a),flat(b)
    return {k:(a.get(k),b.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k)}
class Role:
    def __init__(self,name,finding):
        self.name,self.finding=name,finding; self.id=ids()[name]; lock('role.'+self.id,finding,'projectr')
        self.old=model(self.id); assert self.old['name']==name
        self.m=copy.deepcopy(self.old)
        self.bk=f"{FIX}/backup/roles/{name.replace(' ','_')}.{finding}.{time.strftime('%H%M%S')}.json"; json.dump(self.old,open(self.bk,'w'),ensure_ascii=False)
    def sheet(self,ws):
        x=[i for i in self.m['sheets'] if i['sheetName']==ws]; assert len(x)==1,(ws,len(x)); return x[0]
    def page(self,n):
        x=[i for i in self.m['pages'] if i['name']==n]; assert len(x)==1,(n,len(x)); return x[0]
    def plan(self): return diff(self.old,self.m)
    def drop(self): unlock('role.'+self.id)
    def save(self,what):
        want=self.plan()
        now=model(self.id)
        if diff(self.old,now): self.drop(); raise Stop('role changed meanwhile: '+str(list(diff(self.old,now))[:5]))
        r=s.api_call('AppManagement','EditAppRole',{'appId':APP,'roleId':self.id,'appRoleModel':self.m})
        got=diff(self.old,model(self.id)); extra={k:v for k,v in got.items() if want.get(k)!=v}; miss={k:v for k,v in want.items() if got.get(k)!=v}
        say(self.name,'saved',r,'changed',len(got),'as wanted' if not extra and not miss else 'NOT AS WANTED')
        if extra or miss: say(' extra',list(extra.items())[:12],' missing',list(miss.items())[:12])
        change_log(kind='role',id=self.id,name=self.name,finding=self.finding,lane='projectr',what=what,before=self.bk)
        self.drop(); return not extra and not miss
