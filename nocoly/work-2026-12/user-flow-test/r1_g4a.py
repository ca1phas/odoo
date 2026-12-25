from fixlib import *
from fixlib import _rel_ids,_sig,_keys,_ws
import uuid
from hap_cli.core.app_creator.fields import bidirectional_relation_control
P='r1_g4.json'; F=json.load(open(P)) if os.path.exists(P) else {}
MR=ws_id('Maintenance Requests'); L=('SVC-G4','service')
K=F.setdefault('key',str(uuid.uuid4())); json.dump(F,open(P,'w'))
w=Sheet('Activities',*L)
if not [c for c in w.controls if c['controlName']=='Maintenance Request']:
    lock(w.id,*L)
    try:
        w.load(); b=w._backup('fields',w.controls); before={c['controlId']:_sig(c) for c in w.controls}
        t=w.c('Task'); ctrls=copy.deepcopy(w.controls)
        rev=['6ab0cfb1e54d2a34fa4e8285','6ab24062bd43f55762227545','6ab0cfb1e54d2a34fa4e8286','6ab0cfb1e54d2a34fa4e8287','6ab0cfb1e54d2a34fa4e8288']
        n=bidirectional_relation_control('Maintenance Request',target_worksheet_id=MR,host_worksheet_id=w.id,forward_id=str(uuid.uuid4()),reverse_id=str(uuid.uuid4()),reverse_name='Activities',multi=False,display='dropdown',reverse_display='tab_table',reverse_show_control_ids=rev)
        n.update(row=10,col=0,size=12,alias='x_activities__maintenance_request',desc='The maintenance request this is about.',fieldPermission='111',strDefault='000')
        n['advancedSetting']={**(t['advancedSetting']),**{'chooseshowids':json.dumps(['6b201b64a62994a5e39a450d','6b201b64a62994a5e39a450f','6b201b64a62994a5e39a4518']),'showtype':'3'}}
        n['advancedSetting'].pop('bidirectional',None) if 'bidirectional' not in (n.get('advancedSetting') or {}) else n['advancedSetting'].update(bidirectional='1')
        n['sourceControl'].update(fieldPermission='101',alias='x_maintenance__activities',desc='What is to be done about it, by whom and when.')
        for c in ctrls:
            if c['controlName']=='About' and not any(o['value']=='Maintenance Request' for o in c['options']):
                c['options'].append({**c['options'][-1],'key':K,'value':'Maintenance Request','index':len(c['options'])+1})
        r=_ws.save_controls(s,w.id,_rel_ids(ctrls)+[n],version=w.version)
        if isinstance(r,dict) and r.get('code') not in (None,1): raise Stop('refused '+json.dumps(r,ensure_ascii=False)[:300])
        w.load(); after={c['controlId']:_sig(c) for c in w.controls}
        for i in set(before)|set(after):
            if before.get(i)!=after.get(i): print((after.get(i) or before.get(i))['controlName'],i,_keys(before.get(i,{}),after.get(i,{}))[:6] if i in before else 'NEW')
        change_log(kind='fields',id=w.id,name=w.name,finding=L[0],lane=L[1],steps=['About','Maintenance Request'],what='an activity can be about a maintenance request; new two-way relation',backup=b)
    finally: unlock(w.id)
m=w.c('Maintenance Request'); print({k:m.get(k) for k in('controlId','sourceControlId','row','col','size','dataSource','advancedSetting')})
F['rel']=m['controlId'];F['rev']=m['sourceControlId'];json.dump(F,open(P,'w'))
q=Sheet('Maintenance Requests',*L); print([{k:c.get(k) for k in('controlId','controlName','sourceControlId','row','showControls','fieldPermission','alias')} for c in q.controls if c['type']==29 and c['dataSource']==w.id])
