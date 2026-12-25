# our own test records put right: what the copy workflow and the race left on them before the repair
from lc import *
from hap_cli.core import record as rec
PR=ws_id('Projects'); AL='6b20095c6833155b66a63998'
def put(ws,i,ctrls):
    for k in range(3):
        try: return rec.update_record(s,ws,i,ctrls,app_id=APP,check_rules=False,fill_defaults=False)
        except Exception as e: err=e; time.sleep(1+k)
    raise err
SO='6b2b404e3c113f1770606fef'; WAS='6b2b296c60452c88e5560577'; STILL='6b2b7b60ee32e0febcf24040'; TP='6b2acc57bb0a1fd6d9c22d76'; CPD='6b2acc57bb0a1fd6d9c22d78'; ISC='6b2dfc484c38d63d3e83ccff'; AC='6b201ca7050e3b2a11d0d7b3'
E0=lambda c,t:{'controlId':c,'type':t,'value':'[]' if t==29 else ''}
F={r['rowid'][:8]:r['rowid'] for r in rows('Projects')}
put(PR,F['95aedda8'],[E0(SO,29),E0(WAS,2),E0(STILL,6)]); put(PR,F['cc45b9de'],[E0(STILL,6)])
put(PR,F['01bc932f'],[E0(TP,29),E0(CPD,2),{'controlId':ISC,'type':36,'value':'0'}])
own=rel(row('Projects',F['0d68f520'])[AC])[0]; iv={}
for c in Sheet(AL).controls: iv.setdefault(c['controlName'],c['controlId'])
put(AL,'1418cbac-559f-4162-a785-e3b4bef59415',[{'controlId':iv['Analytic Account'],'type':29,'value':json.dumps([{'sid':own[0],'name':own[1]}])}])
time.sleep(1)
for p in ('95aedda8','cc45b9de','01bc932f'): r=row('Projects',F[p]); print(p,{n:(rel(r.get(c)) if t==29 else r.get(c)) for n,c,t in (('SO',SO,29),('was',WAS,2),('still',STILL,6),('template',TP,29),('copied',CPD,2),('is copy',ISC,36))})
print('hour now on',rel(row(AL,'1418cbac-559f-4162-a785-e3b4bef59415').get(iv['Analytic Account'])))
change_log(kind='records',id=PR,name='Projects',finding='PRJ-B19',lane='project',what='own TEST records put right: Office refit 2027-Copy 95aedda8 (order, order line noted, Still to Invoice emptied), cc45b9de (Still to Invoice emptied), wv A 01bc932f (no longer its own template or copy); one test hour of fx b19 made-Copy moved to the account of that copy; Analytic Account taken off Shop fit-out-Copy e90f9539, RC Job-Copy ec9c5f04, fx b19 made-Copy 0d68f520, which got their own',before='lc_projects_full_before.json')
