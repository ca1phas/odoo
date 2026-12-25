from fixlib import *
from fixlib import _rel_ids,_sig,_keys,_ws
import uuid
from hap_cli.core.app_creator.fields import bidirectional_relation_control
L=('SVC-G2','wms'); w=Sheet('Repair Orders',*L); T=ws_id('Transfer')
SHOW=['6b20174da62994a5e39a448f','6b20174da62994a5e39a4493','6b20174da62994a5e39a4490','6b20174da62994a5e39a4499','6b20174da62994a5e39a449a']
if not [c for c in w.controls if c['controlName']=='Transfer']:
    lock(w.id,*L)
    try:
        w.load(); b=w._backup('fields',w.controls); before={c['controlId']:_sig(c) for c in w.controls}; ctrls=copy.deepcopy(w.controls)
        n=bidirectional_relation_control('Transfer',target_worksheet_id=T,host_worksheet_id=w.id,forward_id=str(uuid.uuid4()),reverse_id=str(uuid.uuid4()),reverse_name='Repairs',multi=False,display='dropdown',reverse_display='tab_table',reverse_show_control_ids=SHOW)
        n.update(row=2,col=1,size=6,alias='picking_id',desc='The transfer that brought in the product to repair.',fieldPermission='101',strDefault='000')
        n['advancedSetting'].update(showtype='3',bidirectional='1')
        n['sourceControl'].update(fieldPermission='100',alias='repair_ids',desc='The repairs of goods that came in with this transfer.')
        r=_ws.save_controls(s,w.id,_rel_ids(ctrls)+[n],version=w.version)
        if isinstance(r,dict) and r.get('code') not in (None,1): raise Stop('refused '+json.dumps(r,ensure_ascii=False)[:300])
        w.load(); after={c['controlId']:_sig(c) for c in w.controls}
        for i in set(before)|set(after):
            if before.get(i)!=after.get(i): print((after.get(i) or before.get(i))['controlName'],i,_keys(before.get(i,{}),after.get(i,{}))[:6] if i in before else 'NEW')
        change_log(kind='fields',id=w.id,name=w.name,finding=L[0],lane=L[1],steps=['Transfer'],what='new two-way relation: the transfer that brought in the product to repair',backup=b)
    finally: unlock(w.id)
m=w.c('Transfer'); print({k:m.get(k) for k in('controlId','sourceControlId','row','col','size','dataSource','fieldPermission','alias')})
t=Sheet('Transfer',*L); print([{k:c.get(k) for k in('controlId','controlName','sourceControlId','row','sectionId','showControls','fieldPermission','alias','enumDefault')} for c in t.controls if c['type']==29 and c['dataSource']==w.id])
