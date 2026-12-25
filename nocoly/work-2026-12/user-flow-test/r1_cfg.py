from fixlib import *
from fixlib import _wf
M=json.load(open('r1_g4.json'))['wid']
def allow(wid,mine,finding='SVC-G4',lane='service'):
    f=Flow(wid,finding,lane)           # locks, stops on unpublished or fresh changes, backs up
    try:
        c=_wf.get_process_config(s,wid); c=c.get('data',c) if 'data' in c else c; old={k:c.get(k) for k in('triggerType','processIds')}
        if mine in (c.get('processIds') or []): print('already'); return
        if c['triggerType']==0: print('starts all'); return
        json.dump(c,open(f'{FIX}/backup/{wid}.config.{time.strftime("%d%H%M%S")}.json','w'))
        ids=(c['processIds'] if c['triggerType']==1 else [])+[mine]
        _wf.save_process_config(s,wid,{'triggerType':1,'processIds':ids}); r=_wf.publish(s,wid,True); assert r.get('isPublish'),r
        n=_wf.get_process_config(s,wid); d={k:(c.get(k),n.get(k)) for k in set(c)|set(n) if c.get(k)!=n.get(k)}; print(wf_info(wid)['name'],{k:v for k,v in d.items() if k not in('processInfoList',)})
        change_log(kind='workflow setting',id=wid,name=f.info['name'],finding=finding,lane=lane,what='may also start '+mine,before=json.dumps(old),after=json.dumps({'triggerType':1,'processIds':ids}))
        assert not f.diff(quiet=True)
    finally: unlock(wid)
if __name__=='__main__':
    allow('6b2a5e41fde3866cd81ba331',M); allow('6b2a5e42f628c04aa3756a82',M)
