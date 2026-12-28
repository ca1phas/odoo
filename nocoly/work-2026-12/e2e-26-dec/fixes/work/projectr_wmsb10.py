"""E2E-WMS-B10: an activity can be about a manufacturing order, and the order lists its activities (as SVC-G4 did it for maintenance requests: work-2026-12/user-flow-test/r1_g4a.py, r1_g4b.py)
   python3 fixes/work/projectr_wmsb10.py look | rel | rest"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
from fixlib import _rel_ids,_sig,_keys,_ws
import uuid
from hap_cli.core.app_creator.fields import bidirectional_relation_control
P=f'{FIX}/work/projectr_wmsb10.json'; F=json.load(open(P)) if os.path.exists(P) else {}; L=('E2E-WMS-B10','projectr'); K=F.setdefault('key',str(uuid.uuid4())); json.dump(F,open(P,'w'))
A=Sheet('Activities',*L); M=Sheet('Manufacturing Orders',*L); PO=Sheet('Purchase Orders'); poact=[c for c in PO.controls if c['type']==29 and c.get('dataSource')==A.id][0]; TITLE='6b200bba6833155b66a63a38'
if 'look' in sys.argv:
    say('rows',[(c['controlName'][:22],c['row'],c['col'],c.get('fieldPermission')) for c in A.controls if 8<=(c.get('row') or 0)<=12])
    say('PO Activities',{k:poact.get(k) for k in('row','col','size','fieldPermission','showControls')},{k:v for k,v in poact['advancedSetting'].items() if k in('showtype','allowlink','allowedit','allowexport','allowadd','allowdelete','sorts')},'strDefault',poact.get('strDefault'))
    say('MO title',[(c['controlName'],c['controlId'],c.get('attribute')) for c in M.controls if c['controlId']==TITLE or c.get('attribute')==1],[(c['controlName'],c['controlId']) for c in M.controls if c['controlName'] in('Product','Status','Source')][:4],'relations of MO shown as tabs:',[(c['controlName'],c['row'],(c.get('advancedSetting') or {}).get('showtype'),c.get('sectionId')) for c in M.controls if c['type'] in(29,34) and c.get('enumDefault')==2 and (c.get('fieldPermission') or '111')[0]=='1'])
if 'rel' in sys.argv and not [c for c in A.controls if c['controlName']=='Manufacturing Order']:
    w=A; lock(w.id,*L)
    try:
        w.load(); b=w._backup('fields',w.controls); before={c['controlId']:_sig(c) for c in w.controls}; t=w.c('Maintenance Request'); ctrls=copy.deepcopy(w.controls)
        n=bidirectional_relation_control('Manufacturing Order',target_worksheet_id=M.id,host_worksheet_id=w.id,forward_id=str(uuid.uuid4()),reverse_id=str(uuid.uuid4()),reverse_name='Activities',multi=False,display='dropdown',reverse_display='tab_table',reverse_show_control_ids=poact['showControls'])
        n.update(row=11,col=0,size=12,alias='x_activities__manufacturing_order',desc='The manufacturing order this is about.',fieldPermission='111',strDefault='000')
        show=[TITLE]+[c['controlId'] for c in M.controls if c['controlName'] in('Product','State','Status') and c['type'] in(29,11) and (c.get('fieldPermission') or '111')[0]=='1'][:2]
        n['advancedSetting']={**t['advancedSetting'],'chooseshowids':json.dumps(show),'showtype':'3','bidirectional':'1'}
        n['sourceControl'].update(fieldPermission='101',alias='x_manufacturing__activities',desc=poact.get('desc') or '')
        for c in ctrls:
            if c.get('alias')=='x_activities__about' and not any(o['value']=='Manufacturing Order' for o in c['options']): c['options'].append({**c['options'][-1],'key':K,'value':'Manufacturing Order','index':len(c['options'])+1})
        r=_ws.save_controls(s,w.id,_rel_ids(ctrls)+[n],version=w.version)
        if isinstance(r,dict) and r.get('code') not in(None,1): raise Stop('refused '+json.dumps(r,ensure_ascii=False)[:300])
        w.load(); after={c['controlId']:_sig(c) for c in w.controls}
        for i in set(before)|set(after):
            if before.get(i)!=after.get(i): say((after.get(i) or before.get(i))['controlName'],i,_keys(before.get(i,{}),after.get(i,{}))[:6] if i in before else 'NEW')
        change_log(kind='fields',id=w.id,name=w.name,finding=L[0],lane=L[1],steps=['About','Manufacturing Order'],what='an activity can be about a manufacturing order; new two-way relation',backup=b)
    finally: unlock(w.id)
    m=w.c('Manufacturing Order'); F['rel'],F['rev']=m['controlId'],m['sourceControlId']; json.dump(F,open(P,'w')); M.load()
    say('relation',F,[{k:c.get(k) for k in('controlId','controlName','row','col','fieldPermission','alias','showControls')} for c in M.controls if c['type']==29 and c['dataSource']==w.id])
if 'rest' in sys.argv:
    R=F['rel']; w=A; M.load(); lk=F.get('lk'); MR='6b2e176c4c38d63d3e83e25c'
    M.change({F['rev']:{'fieldPermission':'101','alias':'x_manufacturing__activities','desc':poact.get('desc') or '','strDefault':poact.get('strDefault') or '','showControls':poact['showControls'],'advancedSetting':{k:v for k,v in poact['advancedSetting'].items() if k in('showtype','allowlink','allowedit','allowexport','allowdelete')}}},'the activities of a manufacturing order, a list to read as on purchase orders')
    if not lk:
        t={k:v for k,v in w.c('Maintenance Request Subject').items() if k not in('controlId','sourceControl','relationControls')}; t.update(controlName='Manufacturing Order Reference',dataSource=f'${R}$',sourceControlId=TITLE,alias='x_activities__manufacturing_order_reference')
        w.add([t],'hidden reference of the manufacturing order, read by Document'); lk=F['lk']=w.c('Manufacturing Order Reference')['controlId']; json.dump(F,open(P,'w'))
    mlk=''
    def fx(inner):
        """asked before all others: the to-do about making it hangs on the sales order too"""
        def g(c):
            d=json.loads(c['dataSource']); e=d['expression']; assert R not in e and e.startswith('IF('); d['expression']=f'IF(AND(ISBLANK(${R}$),ISBLANK(${lk}$)),{e},{inner})'; c['dataSource']=json.dumps(d,ensure_ascii=False)
        return g
    if R not in w.c('Document')['dataSource']: w.change({'Document':fx(f'CONCAT("Manufacturing Order ",IF(ISBLANK(${lk}$),${R}$,${lk}$))'),'Kind':fx('"Manufacturing Order"')},'Document and Kind know the manufacturing order')
    if not [r for r in w.rules() if r['name']=='About: Manufacturing Order']:
        r=copy.deepcopy(w.rule('About: Maintenance Request')); r.pop('ruleId'); r['name']='About: Manufacturing Order'; o=[x['key'] for x in w.c('About')['options'] if x['value']=='Maintenance Request'][0]; w.save_rule(json.loads(json.dumps(r).replace(o,F['key']).replace(MR,R)),'shows Manufacturing Order when chosen in About')
    r=w.rule('About: chosen')
    if R not in json.dumps(r): g=json.loads(json.dumps(r['filters'][-1]).replace(MR,R)); assert R in json.dumps(g); r['filters'].append(g); w.save_rule(r,'About hides once the manufacturing order is chosen')
    T=Sheet('Activity Types',*L)
    if not any(o['value']=='Manufacturing Order' for o in T.c('Model')['options']): T.change({'Model':lambda c:c['options'].append({**c['options'][-1],'key':F['key'],'value':'Manufacturing Order','index':len(c['options'])+1})},'an activity type can be for manufacturing orders')
