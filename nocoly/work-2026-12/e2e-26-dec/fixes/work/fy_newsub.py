"""E2E-FIN-B11: a sub-process of its own that waits for the expenses and then takes the documents off a cancelled payment; nobody waits for it.   fy_newsub.py build | publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
from salesr_lib import _wf,_fn
MAIN='6ac47926a7d6780599905412'; PAY='6ab64ff1e43d174ab36df730'; P=f'{FIX}/work/fy/newsub.json'; J=json.load(open(P)) if os.path.exists(P) else {}
SN='Invoicing Sub - A cancelled payment names no document any more'
EXPLAIN='Called when a payment that was confirmed is cancelled, and not waited for. Waits two minutes, because an expense follows its payment after one minute and finds it by the documents of the payment. Then takes the documents off the payment, if it is still cancelled.'
W1,W2,W3,W4='Wait until its expenses have followed','The payment, if it is still cancelled','Is it still cancelled?','It names no document any more'
if not J.get('id'):
    f=Flow(MAIN,'E2E-FIN-B11','financey')
    try:
        st=f.rows[0]['id']; x=f.add(st,SUB,'draft',ws=PAY); f.set(x,{'appId':PAY,'appType':1,'selectNodeId':st,'executeType':2,'subProcessId':'','subProcessName':SN,'nextExecute':False,'fields':[],'executeAllCount':50000}); u=f.d(x)['subProcessId']; assert u,'no sub-process came'
        J['id']=u; json.dump(J,open(P,'w')); say('new sub-process',u)
    finally: f.drop()
u=J['id']; g=new_sub(u,'E2E-FIN-B11','financey'); st,sn=g.rows[0]['id'],g.rows[0]['name']
m=json.load(open(f'{FIX}/work/fy/{MAIN}/all.json'))['det']; old=lambda i: _clean2(m[i])
def _clean2(d):
    from fixlib import _clean
    return copy.deepcopy(_clean(d))
if len(g.nodes)==1:
    a=g.add(st,DELAY,W1); g.set(a,{k:v for k,v in old('6b2c8b63becccd95cf18ecfa').items() if k.endswith('FieldValue') or k=='actionId'})
    b=g.add(a,SEARCH,W2,action='406',ws=PAY); w=old('6b2c8b65ffa867db91c5e14f'); fl=json.loads(json.dumps(w['filters']).replace('6b2c8b65ffa867db91c5e14f',b).replace('6ac47926a7d6780599905413',st).replace('When a payment is made or changed',sn)); g.set(b,{'appId':PAY,'appType':1,'actionId':'406','executeType':2,'sorts':w['sorts'],'filters':fl})
    q,p=branch(g,b,W3,[('Yes',[[cond(b,W2,SEARCH,'406','rowid','Record ID',2,'7')]]),('No',None)])
    c=g.add(p[0],ACTION,W4,action='2',ws=PAY); fd=[x for x in old('6b2c8b69e4b29d3f7d2004e8')['fields'] if x['fieldId']=='6ab65000e43d174ab36df73e']; assert len(fd)==1 and fd[0]['isClear']; g.set(c,{'appId':PAY,'appType':1,'actionId':'2','selectNodeId':b,'fields':fd})
g._read(); g.show(); ok,t=g.check(); say('valid',ok,'' if ok else t[:600])
if ok and 'publish' in sys.argv:
    i=wf_info(u)
    if i['name']!=SN: _wf.rename_process(s,u,SN,EXPLAIN)
    c=_wf.get_process_config(s,u); c=c.get('data',c)
    if c.get('triggerType')!=2: _wf.save_process_config(s,u,{'triggerType':2})
    r=_wf.publish(s,u,True); i=wf_info(u); c=_wf.get_process_config(s,u); c=c.get('data',c); say('published',(r or {}).get('isPublish'),i,'starts others:',c.get('triggerType'),c.get('processIds'))
    J['version']=i['version']; json.dump(J,open(P,'w')); change_log(kind='new workflow',id=u,name=i['name'],finding='E2E-FIN-B11',lane='financey',what='waits for the expenses of a cancelled payment and then takes the documents off it; not waited for',after=i['version'])
