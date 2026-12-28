"""E2E-NEW-B14: a later Invoice Date on a draft without Payment Terms: the Due Date moves along.   flow [pub] | rule"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
W='6aab8d164f2a99acac144995'; ST='6aab8d164f2a99acac144996'; G='6aab8d19a1c923a16e07c3e4'; NONE='6aab8d1a4f2a99acac144ac9'; INV,DUE,PT,STA='6aa920d74a73a3142152e68b','6aa920d74a73a3142152e68c','6aab8b6b7d58b0f449311740','6aa9f847e54d2a34fa4dfeef'
SRC="""// A document without Payment Terms: does its Due Date take the Invoice Date? When it is empty, and on a draft when the Invoice Date was moved past it: the app had filled it in from the
// Invoice Date, and a document is never due before it is made out (27 Dec 2026). In: invoice, due (days), draft ('Draft' or its key). Out: take '1' or '0'. ES5 only.
function day(v) { var m = /(\\d{4})\\D(\\d{1,2})\\D(\\d{1,2})/.exec(String(v === undefined || v === null ? '' : v)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : 0; }
var invoice = day(input.invoice), due = day(input.due), draft = /Draft|0979d4bb-c722-4fa4-9591-1bfb0fb04d05/.test(JSON.stringify(input.draft || ''));
output = {take: invoice && (!due || (draft && due < invoice)) ? '1' : '0'};"""
if 'flow' in sys.argv:
    f=Flow(W,'E2E-NEW-B14','salesr'); SN=f.nodes[ST]['name']; old=f.d(ST)['operateCondition']
    f.set(ST,lambda d:d.update(operateCondition=[*old,[cond(ST,SN,0,'',PT,'Payment Terms',29,'8',en=1),cond(ST,SN,0,'',INV,'Invoice Date',15,'7'),cond(ST,SN,0,'',STA,'Status',11,'1',[{'value':{'key':'0979d4bb-c722-4fa4-9591-1bfb0fb04d05','value':'Draft'}}])]]))
    CN='Does its Due Date take the Invoice Date?'; c1=code(f,NONE,CN,{'invoice':f'${G}-{INV}$','due':f'${G}-{DUE}$','draft':f'${G}-{STA}$'},SRC,{'invoice':'2026-12-28','due':'2026-12-27','draft':'Draft'})
    f.set('6ab624db886e6e7c8b7522b7',lambda d:d.update(conditions=[[cond(c1,CN,14,'102','take','take',2,'1',[{'value':'1'}],at=12)]]))
    f.set('6ab624db886e6e7c8b7522b8',lambda d:d.update(conditions=[[cond(c1,CN,14,'102','take','take',2,'1',[{'value':'0'}],at=12)]]))
    f.show(); ok,t=f.check(); print('valid',ok,t[:300] if not ok else ''); print(json.dumps(f.d(ST)['operateCondition'],ensure_ascii=False)[:100],len(f.d(ST)['operateCondition']))
    if 'pub' in sys.argv: f.publish([SN,CN,f.nodes['6ab624db886e6e7c8b7522b7']['name'],f.nodes['6ab624db886e6e7c8b7522b8']['name']],'On a draft without Payment Terms the Due Date moves along when the Invoice Date is moved past it')
    else: f.drop()
if 'rule' in sys.argv:
    w=Sheet('Invoices','E2E-NEW-B14','salesr'); r=w.rule('6b2c900d60452c88e55990ce'); g=r['filters'][0]['groupFilters']
    if any(c['controlId']=='ctime' for c in g): print('has it already')
    else:
        m=copy.deepcopy(next(c for c in g if c['filterType']==8)); m.update(controlId='ctime',dataType=16,filterType=7); g.append(m); w.save_rule(r,'The refusal holds on a new document only; on a saved draft the Due Date moves along with the Invoice Date')
