"""E2E-NEW-B18: a new vendor price without a product is told to the person who made it, once for a whole file.   new | show | check | pub"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
from fixlib import _fn, _wf, wf_info
FI='E2E-NEW-B18'; P=f'{FIX}/work/extraz_b18.json'; J=json.load(open(P)) if os.path.exists(P) else {}
NAME='Purchase - A new vendor price without a product is told'; VP='6b253092ee32e0febcedc01a'
PROD,PRICE,VENDOR='6b2530a74c38d63d3e7c9448','6b2530a260452c88e5530d30','6b2a1f4d60452c88e554f624'
SN='A vendor price was made without a product'
SRC="""function list(v) {
  if (v === null || v === undefined || v === '') return [];
  if (Array.isArray(v)) return v;
  try { var j = JSON.parse(v); return Array.isArray(j) ? j : [j]; } catch (e) { return String(v).split(','); }
}
function text(v) { return v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v).trim(); }
function money(v) { var n = Number(text(v).replace(/[^0-9.-]/g, '')); return text(v) === '' || isNaN(n) ? 'no price' : n.toFixed(2).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ','); }
// The prices that still have no product, oldest first. Those made by one person within 35 seconds belong together: the first of them tells about all.
var ids = list(input.ids), at = list(input.at), vendors = list(input.vendors), prices = list(input.prices), who = list(input.who), me = text(input.id), rows = [], i;
for (i = 0; i < ids.length; i++) rows.push({id: text(ids[i]), at: Date.parse(text(at[i]).replace(' ', 'T')), vendor: vendors.length === ids.length ? text(vendors[i]) : '', price: prices.length === ids.length ? money(prices[i]) : '', who: who.length === ids.length ? text(who[i]) : ''});
var mine = rows.filter(function (r) { return r.id === me; })[0], group = [];
if (mine && isNaN(mine.at)) group = [mine];
else if (mine) {
  rows = rows.filter(function (r) { return r.who === mine.who && !isNaN(r.at); }).sort(function (a, b) { return a.at - b.at || (a.id < b.id ? -1 : 1); });
  for (i = 0; i < rows.length; i++) { if (!group.length || rows[i].at - group[0].at > 35000) { if (group.length && group[0].id === me) break; group = [rows[i]]; } else group.push(rows[i]); }
  if (group[0].id !== me) group = [];
}
var names = group.slice(0, 15).map(function (r) { return (r.vendor || 'no vendor') + ', ' + (r.price || 'no price'); }).join('; ') + (group.length > 15 ? '; and ' + (group.length - 15) + ' more' : '');
var one = group.length === 1;
output = {tell: group.length ? '1' : '0', count: String(group.length), text: group.length ? (one ? 'A new vendor price has no product: ' : group.length + ' new vendor prices have no product: ') + names + '. No purchase order can use ' + (one ? 'it' : 'them') + '. In an imported file this happens when the name of a product is not known here. Open Vendor Pricelists and choose the product' + (one ? '' : ' on each of them') + ', or delete ' + (one ? 'the row' : 'the rows') + '.' : ''};"""
if 'new' in sys.argv:
    if not J.get('wf'):
        r=_wf.create_process(s,'',NAME,relation_id=APP,relation_type=2,start_event_app_type=1,explain='When a vendor price is made without a product, for example by an import with an unknown product name, the person who made it is told which prices these are. One message for all prices of one file. Prices that get their product within 45 seconds are left alone.'); J.update(wf=r['id'],start=r['triggerNodeId']); json.dump(J,open(P,'w'))
    f=new_sub(J['wf'],FI,'extraz'); st=J['start']
    if len(f.nodes)==1:
        f.set(st,dict(name=SN,appId=VP,appType=1,triggerId='1',assignFieldIds=[],operateCondition=[[cond(st,SN,0,'',PROD,'Product',29,'32')]]))
        w=f.add(st,DELAY,'Wait until the file is in',action='301'); f.set(w,secs(None,'45'))
        A='Vendor prices without a product'; a=f.add(w,MANY,A,action='400',ws=VP)
        f.set(a,{'appId':VP,'appType':1,'actionId':'400','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(a,A,13,'400',PROD,'Product',29,'32')]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':False}],'numberFieldValue':{'fieldValue':'500'}})
        C='Which ones came together?'; c=code(f,a,C,{'id':f'${st}-rowid$','ids':f'${a}-rowid$','at':f'${a}-ctime$','vendors':f'${a}-{VENDOR}$','prices':f'${a}-{PRICE}$','who':f'${a}-caid$'},SRC,{'id':'x','ids':'["y","x","z"]','at':'["2026-12-27 17:00:20","2026-12-27 17:00:01","2026-12-27 16:00:01"]','vendors':'["A","B","C"]','prices':'["9.00","1200","3"]','who':'["m","m","m"]'})
        _,p=branch(f,c,'Is this the first of them?',[('Yes: tell about all of them',[[cond(c,C,CODE,'102','tell','tell',2,'1',[dict(value='1')],at=12)]]),('No: another one tells',None)])
        tell(f,p[0],'Vendor price without a product',f'${c}-text$')
f=new_sub(J['wf'],FI,'extraz')
if 'show' in sys.argv or 'new' in sys.argv:
    f.show()
    for r in f.rows:
        d=f.det[r['id']]; print('  ',r['name'],[(x['filedValue'],x['conditionId'],len(x['conditionValues'])) for g in (d.get('operateCondition') or [y for z in d.get('filters') or [] for y in z['conditions']]) for x in g], (d.get('secondFieldValue') or {}).get('fieldValue') or '', d.get('triggerId') or '')
if 'check' in sys.argv or 'new' in sys.argv: ok,t=f.check(); print('valid',ok,t[:500] if not ok else '')
if 'pub' in sys.argv:
    ok,t=f.check(); assert ok,t[:300]
    _wf.save_process_config(s,J['wf'],{'triggerType':2,'processIds':[]}); r=_wf.publish(s,J['wf'],True); i=wf_info(J['wf']); print('published',(r or {}).get('isPublish'),i)
    change_log(kind='new workflow',id=J['wf'],name=i['name'],finding=FI,lane='extraz',steps=[r['name'] for r in f.rows],what='A new vendor price without a product is told to the person who made it',before='',after=i['version'])
if 'nopush' in sys.argv:      # a message on the screen is only possible as the answer to a button; here the run failed on it
    n='Vendor price without a product: on the screen'
    if n in [r['name'] for r in f.rows]: f.remove(n,replaced=True)
    ok,t=f.check(); assert ok,t[:300]; r=_wf.publish(s,J['wf'],True); i=wf_info(J['wf']); print('published',(r or {}).get('isPublish'),i['version'],[x['name'] for x in new_sub(J['wf'],FI,'extraz').rows][-3:])
    change_log(kind='workflow',id=J['wf'],name=i['name'],finding=FI,lane='extraz',steps=[n],what='the step on the screen taken out: only a button can answer there',before='',after=i['version'])
