"""E2E-NEW-B23: credit limits changed again while the app still works through the contacts.   off (new small workflow) | main [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
from fixlib import _fn,_wf
CO=ws_id('Companies'); CT=ws_id('Contacts'); w=Sheet('Companies'); USED=w.c('Sales Credit Limit')['controlId']; LIM='6b2ad20e60452c88e555b8e1'; MAIN='6b2ad391e4b29d3f7dc5023d'
P=f'{UAT}/fixes/work/salesr_b23.json'; J=json.load(open(P)) if os.path.exists(P) else {}
OFFNAME='Contacts - No credit limit holds when the company uses none'; BULK='No limit holds any more'
def bulk(f,after):
    n=f.add(after,MANY,BULK,action='412',ws=CT)
    f.set(n,{'appId':CT,'appType':1,'actionId':'412','filters':[{'spliceType':1,'conditions':[[cond(n,BULK,13,'412',LIM,'Limit that holds',6,'12',[{'value':'0'}])]]}],'fields':[{'fieldId':LIM,'type':6,'enumDefault':0,'fieldValue':'0'}]})
    d=f.d(n); print('  bulk:',d['actionId'],d['appId']==CT,[[ (x['filedValue'],x['conditionId'],[v.get('value') for v in x['conditionValues']]) for x in g] for g in d['filters'][0]['conditions']],[(x['fieldId'][-4:],x.get('fieldValue')) for x in d['fields'] if x.get('fieldValue') not in (None,'')]); return n
if 'off' in sys.argv:
    if not J.get('off'):
        r=_wf.create_process(s,'',OFFNAME,relation_id=APP,relation_type=2,start_event_app_type=1,explain='When Sales Credit Limit is taken off the company, no customer has a credit limit any more and no document warns: at once, without waiting for the list of all contacts to be worked through.'); J.update(off=r['id'],offstart=r['triggerNodeId']); json.dump(J,open(P,'w'))
    f=new_sub(J['off'],'E2E-NEW-B23'); st=J['offstart']; SN='Sales Credit Limit is taken off the company'
    if len(f.nodes)==1:
        c=[[cond(st,SN,0,'',USED,'Sales Credit Limit',36,'30')]]; f.set(st,dict(name=SN,appId=CO,appType=1,triggerId='4',assignFieldIds=[USED],operateCondition=c)); bulk(f,st)
    f._read(); f.show(); d=f.d(st); print('start:',d.get('triggerId'),d.get('assignFieldIds')==[USED],json.dumps(d.get('operateCondition'))[:260]); ok,t=f.check(); print('valid',ok,t[:300] if not ok else '')
    if ok and 'pub' in sys.argv:
        _wf.save_process_config(s,J['off'],{'triggerType':2,'processIds':[]}); r=_wf.publish(s,J['off'],True); i=wf_info(J['off']); print('published',(r or {}).get('isPublish'),i); change_log(kind='new workflow',id=J['off'],name=i['name'],finding='E2E-NEW-B23',lane='salesr',steps=[r['name'] for r in f.rows],what='Credit limits switched off for the company take effect at once',before='',after=i['version'],backup='')
if 'main' in sys.argv:
    f=Flow(MAIN,'E2E-NEW-B23','salesr'); st='6b2ad391e4b29d3f7dc50255'; EV,SUBN='6b2ad394f628c04aa3e4e214','6b2ad395becccd95cfcd5ed2'; SN=f.nodes[st]['name']
    f.set(st,lambda d:d.update(operateCondition=[[cond(st,SN,0,'',USED,'Sales Credit Limit',36,'29')]]))
    NOW='The company as it is now'; n1=one(f,SUBN,NOW,CO,lambda n,nm:[cond(n,nm,7,'406','rowid','Record ID',2,'1',[ref(st,SN,0,'','rowid','Record ID')])])
    SRC="""// The list of contacts takes minutes. A change of the company during that time starts no run of its own: this looks for one at the end (27 Dec 2026).
// In: used (Sales Credit Limit as it stands now), began (when the company was last changed, as this run started), now (the same, as it stands now)
// Out: state: 'off' no limits are used any more, 'again' it was changed meanwhile, 'done'. ES5 only.
function text(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function on(v) { return parseFloat(text(v)) === 1 || text(v) === 'true'; }
output = {state: !on(input.used) ? 'off' : text(input.began) !== text(input.now) ? 'again' : 'done', began: text(input.began), now: text(input.now)};"""
    CN='Was it changed in the meantime?'; c1=code(f,n1,CN,{'used':f'${n1}-{USED}$','began':f'${st}-utime$','now':f'${n1}-utime$'},SRC,{'used':'1','began':'a','now':'b'})
    S_=lambda v:[[cond(c1,CN,14,'102','state','state',2,'1',[{'value':v}])]]
    g1,p=branch(f,c1,'Are credit limits still used?',[('No',S_('off')),('Yes',None)]); bulk(f,p[0])
    g2,q=branch(f,p[1],'Must all contacts be worked out once more?',[('Yes: the company was changed meanwhile',S_('again')),('No',None)])
    a=copy.deepcopy(f.det[EV]); A2,B2='Every contact, once more','Work out each of them, once more'; m=f.add(q[0],MANY,A2,action='400',ws=CT)
    t2=json.loads(json.dumps({k:v for k,v in a.items() if k!='name'}).replace(EV,m).replace(f'"{f.nodes[EV]["name"]}"',f'"{A2}"')); f.set(m,t2)
    x=f.add(m,SUB,B2,ws=CT); b=f.det[SUBN]; f.set(x,{'appId':CT,'appType':1,'selectNodeId':m,'executeType':b['executeType'],'subProcessId':b['subProcessId'],'subProcessName':b['subProcessName'],'nextExecute':True,'fields':[],'executeAllCount':b.get('executeAllCount',50000)})
    f._read(); f.show(); e=f.d(m); print('once more:',e.get('actionId'),e.get('numberFieldValue',{}).get('fieldValue'),[[(c['filedValue'],c['conditionId']) for c in g] for g in e['filters'][0]['conditions']],'| sub',f.d(x)['subProcessId']==b['subProcessId'],f.d(x)['executeType'],f.d(x)['selectNodeId']==m)
    ok,tx=f.check(); print('valid',ok,tx[:300] if not ok else '')
    if ok and 'pub' in sys.argv: f.publish([r['name'] for r in f.rows if r['id'] not in f.before]+[f.nodes[st]['name']],'At the end the app looks whether the company was changed while it worked through the contacts: limits no longer used are taken off, other limits are worked out once more; it starts only when limits are used')
    else: f.drop()
