"""E2E-SALES-B7: a transfer whose goods come from another operation reads "Waiting Another Operation".   new [pub] | readers [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
from fixlib import _fn,_wf
SM=ws_id('Stock Moves'); WAIT,OTHER='be5f6b70-28aa-46da-bd47-0d7aa857c302','80fb3e6b-7f0a-49cb-b451-43160eead301'; M_TR,M_ST,M_FROM='6ac327555e337edf2bf1bf5c','6ac322a60e590eb436fe2d95','6b2538fe60452c88e5531195'
M_DONE={'key':'970f8058','value':'Done'}; MC=next(c for c in meta(SM) if c['controlId']==M_ST); MK={o['value']:o['key'] for o in MC['options']}
P=f'{UAT}/fixes/work/salesr_b7.json'; J=json.load(open(P)) if os.path.exists(P) else {}
NAME='Inventory - A transfer that waits for another operation says so'; SN='A transfer waits'
SRC="""// Does a waiting transfer wait for another operation? As Odoo (stock.picking _compute_state): "Waiting Another Operation" when all its open operations wait for one, "Waiting" when one of them
// waits for stock. In: id (the transfer), from (Assigned From Receipt of each open operation: 'mto' while a purchase, an order or a transfer that brings the goods is not done).
// Out: id, 'none' when the state stays. ES5 only.
function list(v) {
  if (v === undefined || v === null || v === '') return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  try { var j = JSON.parse(v); return Object.prototype.toString.call(j) === '[object Array]' ? j : [j]; } catch (e) { return [v]; }
}
var from = list(input.from), n = 0, i;
for (i = 0; i < from.length; i++) if (String(from[i] === null || from[i] === undefined ? '' : from[i]).trim() === 'mto') n++;
output = {id: from.length > 0 && n === from.length ? String(input.id) : 'none'};"""
def dd(v): return {'value':{'key':v[0],'value':v[1]}}
if 'new' in sys.argv:
    if not J.get('wf'):
        r=_wf.create_process(s,'',NAME,relation_id=APP,relation_type=2,start_event_app_type=1,explain='When a transfer gets the status Waiting and all its open operations wait for goods that another transfer, a purchase or a manufacturing order brings, its status becomes Waiting Another Operation. A transfer that waits for stock keeps Waiting.'); J.update(wf=r['id'],start=r['triggerNodeId']); json.dump(J,open(P,'w'))
    f=new_sub(J['wf'],'E2E-SALES-B7'); st=J['start']
    if len(f.nodes)==1:
        f.set(st,dict(name=SN,appId=TR,appType=1,triggerId='2',assignFieldIds=[T_STATUS],operateCondition=[[cond(st,SN,0,'',T_STATUS,'Status',11,'1',[dd((WAIT,'Waiting'))])]]))
        A='Its open operations'; a=f.add(st,MANY,A,action='400',ws=SM)
        f.set(a,{'appId':SM,'appType':1,'actionId':'400','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(a,A,13,'400',M_TR,'Transfer',29,'33',[ref(st,SN,0,'','rowid','Record ID')],en=1),cond(a,A,13,'400',M_ST,'Status',11,'2',[dd((MK['Done'],'Done')),dd((MK['Cancelled'],'Cancelled'))])]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'numberFieldValue':{'fieldValue':'100'}})
        C='Do they all wait for another one?'; c1=code(f,a,C,{'id':f'${st}-rowid$','from':f'${a}-{M_FROM}$'},SRC,{'id':'x','from':'["mto"]'})
        U='It waits for another operation'; u=f.add(c1,SEARCH,U,action='421',ws=TR)
        f.set(u,{'appId':TR,'appType':1,'actionId':'421','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(u,U,7,'421','rowid','Record ID',2,'1',[{**ref(c1,C,14,'102','id','id',at=12)}]),cond(u,U,7,'421',T_STATUS,'Status',11,'1',[dd((WAIT,'Waiting'))])]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'fields':[{'fieldId':T_STATUS,'type':11,'enumDefault':0,'fieldValue':OTHER}]})
    f._read(); f.show(); 
    for r in f.rows:
        d=f.det[r['id']]; q=d.get('filters') or []; print('  ',r['name'],[[ (x['filedValue'],x['conditionId'],[ (v.get('value') or {}).get('value') if isinstance(v.get('value'),dict) else (v.get('value') or v.get('controlName')) for v in x['conditionValues']]) for x in g] for y in q for g in y['conditions']] or d.get('operateCondition') and [(x['filedValue'],x['conditionId'],len(x['conditionValues'])) for g in d['operateCondition'] for x in g],d.get('executeType'))
    ok,t=f.check(); print('valid',ok,t[:400] if not ok else '')
    if ok and 'pub' in sys.argv:
        _wf.save_process_config(s,J['wf'],{'triggerType':2,'processIds':[]}); r=_wf.publish(s,J['wf'],True); i=wf_info(J['wf']); print('published',(r or {}).get('isPublish'),i); change_log(kind='new workflow',id=J['wf'],name=i['name'],finding='E2E-SALES-B7',lane='salesr',steps=[r['name'] for r in f.rows],what='A transfer whose goods another operation brings reads Waiting Another Operation',before='',after=i['version'],backup='')
if 'readers' in sys.argv:
    def both(d,nid):
        k=0
        for y in d['filters']:
            for g in y['conditions']:
                for x in g:
                    if x['filedId']==T_STATUS and WAIT in json.dumps(x['conditionValues']) and len(x['conditionValues'])==1: x['conditionId']='1'; x['conditionValues']=[dd((WAIT,'Waiting')),dd((OTHER,'Waiting Another Operation'))]; k+=1
        print('   conditions changed',k); assert k==1
    f=Flow('6afbd2a418773a258146e446','E2E-SALES-B7','salesr'); n='Open transfers that miss goods'; f.set(n,lambda d:both(d,n)); f.publish([n],'The daily reservation also looks at transfers that read Waiting Another Operation, as it did when they read Waiting') if 'pub' in sys.argv else f.drop()
    f=Flow('6b2c2de4fde3866cd8cffb72','E2E-SALES-B7','salesr'); n='Its transfer is no longer waiting'; f.set(n,lambda d:both(d,n)); c='What is it now?'; src=f.code(c); a="waits=/be5f6b70|^Waiting$/"; assert src.count(a)==1
    f.set(c,lambda d:d.update(code=src.replace(a,"waits=/be5f6b70|80fb3e6b|^Waiting( Another Operation)?$/"))); f.publish([n,c],'A transfer that reads Waiting Another Operation also becomes Ready when its lines are filled by hand') if 'pub' in sys.argv else f.drop()
