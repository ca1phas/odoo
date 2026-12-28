"""E2E-NEW-B3: Confirm of Invoices waits until the taxes of a document saved a moment ago follow its fiscal position.
   python3 fixes/work/tax_wait.py build | publish     build: the step in Confirm as a draft and the sub-process behind it (published); publish: Confirm itself"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
W='6aa9f89b4f2a99acac043704'; INV='6aa90facf363582dd37a62f7'; LINE='6aaa2b50e54d2a34fa4e0221'; FPS='6ac33acc0e590eb436fe31d3'; SYS='5d39140d381d42d20db0c4da'; P=f'{FIX}/work/tax_wait.json'
SN='Invoicing Sub - The taxes of a new document follow its fiscal position first'; SX='Let the taxes of a new one follow first'
FPID,CC,TOT,STAT='6ac3409e6f62fbbb4fe6e9b3','6adaea96cf693fce891ad7c0','6aa9f847e54d2a34fa4dfef5','6aa9f847e54d2a34fa4dfeef'; DRAFT={'key':'0979d4bb-c722-4fa4-9591-1bfb0fb04d05','value':'Draft'}
WHO,ORD,REV,POS='6aa920d74a73a3142152e689','6ab2cbf2e43d174ab3cd77ab','6ad9e5518b55cec05722026c','6b14c218e65be97d24815c17'; HID,HCC='6ac33b530e590eb436fe31f3','6ac340926f62fbbb4fe6e9ad'
HELP="""function str(v){while(v&&typeof v==='object')v=Array.isArray(v)?v[0]:(v.value||v.name||'');v=String(v===undefined||v===null?'':v).trim();if(v.charAt(0)==='['){try{return str(JSON.parse(v));}catch(e){}}return v;}
"""
C1="""// A document saved a moment ago gets its fiscal position some seconds later, and the taxes of its lines follow that one, 20 to 25 seconds in all
// (Invoices: fiscal position from the customer; swap the taxes of lines saved before the fiscal position; the lines' own workflow; the roll-up).
// Confirm must not post it before that. The position of the own country changes no tax, so nobody waits for that one.
// In: made, now (its Creation Time, which comes without seconds, and this moment), fp (its Fiscal Position ID), cc (its customer's country code), home
//     (the ID of the position that is detected for the own country). Out: go ('wait': look at its lines first, or 'on').
"""+HELP+"""function at(v){var m=str(v).match(/(\\d{4})\\D(\\d{1,2})\\D(\\d{1,2})\\D+(\\d{1,2}):(\\d{2})(?::(\\d{2}))?/);return m?Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0))/1000:NaN;}
var fp=str(input.fp),age=at(input.now)-at(input.made);
output={go:!(age>=180)&&(fp?fp!==str(input.home):str(input.cc)!=='')?'wait':'on',secs:1,age:String(age)};
"""
C2="""// Do the taxes of the document follow its fiscal position now, and if not, how long may it still take?
// In, as they are now: fp, swapped (its Fiscal Position ID, and Lines swapped for: the ID its lines were told to follow), cc (its customer's country code),
//     total (its Total); ids, keys, totals (one entry a product line, a hundred at most: Record ID, Taxes key, Total). A line's Taxes key says 'product'
//     while it has the product's own taxes, "|<ID>" when they follow that position, and nothing when somebody chose them: those stay.
//     home, homecc (ID and country code of the position of the own country), plus (seconds to add). Out: more ('yes' or 'no'), secs, say.
"""+HELP+"""function list(v){if(Array.isArray(v))return v;v=String(v===undefined||v===null?'':v).trim();if(!v)return [];if(v.charAt(0)==='['){try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){}}return [v];}
function num(v){return parseFloat(str(v).replace(/,/g,''))||0;}
var fp=str(input.fp),told=str(input.swapped),home=str(input.home),cc=str(input.cc),n=list(input.ids).length,keys=list(input.keys).map(str),sum=0,left=0;
list(input.totals).forEach(function(x){sum+=num(x);});
var follow=keys.every(function(k){return k===''||k==='|'+fp;}),added=n>=100||Math.abs(sum-num(input.total))<0.005;
if(n===0||fp&&fp===home||!fp&&!cc||told&&told!==fp)left=0;          // no line, the own country, no position at all, or somebody chose another position
else if(!fp&&cc===str(input.homecc))left=5;                           // its position is about to come, most likely the one of the own country
else if(!told)left=20;else if(!follow)left=12;else if(!added)left=6;
output={more:left?'yes':'no',secs:left?left+num(input.plus):1,say:'position '+(fp||'-')+', told '+(told||'-')+', '+n+' lines, keys '+keys.join(' ')+', '+sum+' of '+num(input.total)};
"""
def mk(wid):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'E2E-NEW-B3','repair',set(),set(); f.info=dict(name=''); f._read(); return f
def ref(n,name,nt,act,cid,label,at=1): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':at,'actionId':act,'controlId':cid,'controlName':label,'sourceType':0}
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0,at=1): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':at,'actionId':act,'filedId':fid,'filedValue':label,'sourceType':0,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def code(f,after,name,inputs,src,test):
    n=f.add(after,CODE,name,action='102'); f.set(n,dict(actionId='102',code=src,inputDatas=[dict(name=k,value=v,type=None,nodeId='') for k,v in inputs.items()],maxRetries=1)); f.results(n,test); f._read(); return n
def branch(f,after,name,yes,conds,no):
    had=set(f.nodes); g=f.add(after,BRANCH,name,None,extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; f.set(p[0],dict(name=yes,conditions=conds)); f.set(p[1],dict(name=no)); f._read(); return p
def secs(n=None,fixed='0'):
    z=dict(fieldValue='0',fieldNodeId='',fieldNodeType=None,fieldNodeName='',fieldAppType=None,fieldActionId=None,fieldControlId='',fieldControlName='',fieldControlType=None,sourceType=None); x=dict(z,fieldValue=fixed)
    if n: x=dict(fieldValue='',fieldNodeId=n[0],fieldNodeType=14,fieldNodeName=n[1],fieldAppType=12,fieldActionId='102',fieldControlId='secs',fieldControlName='secs',fieldControlType=6,sourceType=6)
    return dict(actionId='301',numberFieldValue=z,hourFieldValue=z,minuteFieldValue=z,secondFieldValue=x)
def sub(f):
    st=f.rows[0]['id']; sn=f.rows[0]['name']; S1='The fiscal position at home'
    a=f.add(st,SEARCH,S1,action='406',ws=FPS); f.set(a,{'appId':FPS,'appType':1,'actionId':'406','executeType':2,'sorts':[{'controlId':'6ac33b530e590eb436fe31e6','controlType':6,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(a,S1,7,'406','6ac33b530e590eb436fe31f2','Active',36,'29'),cond(a,S1,7,'406','6ac33b530e590eb436fe31e7','Detect Automatically',36,'29'),cond(a,S1,7,'406','6ac33b530e590eb436fe31ec','Country',29,'7',en=1)]]}]})
    N1='How long its taxes may still take'; c=code(f,a,N1,dict(made=f'${st}-ctime$',now=f'${SYS}-nowTime$',fp=f'${st}-{FPID}$',cc=f'${st}-{CC}$',home=f'${a}-{HID}$',homecc=f'${a}-{HCC}$'),C1,dict(made='2026-12-26 18:00:00',now='2026-12-26 18:00:05',fp='2',cc='SG',home='1',homecc='MY'))
    S=lambda fid,label,ft,cid,vals=(),en=0: cond(st,sn,0,'',fid,label,ft,cid,vals,en)
    p=branch(f,c,'May its taxes still change?','Yes',[[cond(c,N1,14,'102','go','go',2,'1',[dict(value='wait')],at=12),S(STAT,'Status',11,'1',[dict(value=DRAFT)]),S(WHO,'Customer / Vendor',29,'7',en=1),S(ORD,'Sales Orders',29,'8',en=2),S(REV,'Reversal of',29,'8',en=1),S(POS,'POS Orders',29,'8',en=2)]],'No')
    d=f.add(p[0],DELAY,'Let them follow the fiscal position'); f.set(d,secs((c,N1)))
    S2='The document now'; e=f.add(d,SEARCH,S2,action='406',ws=INV); f.set(e,{'appId':INV,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(e,S2,7,'406','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])]]}]})
    M1='Its product lines now'; m=f.add(e,MANY,M1,action='400',ws=LINE); f.set(m,{'appId':LINE,'appType':1,'actionId':'400','executeType':2,'numberFieldValue':{'fieldValue':'100'},'filters':[{'spliceType':1,'conditions':[[cond(m,M1,13,'400','6aaa2baae43d174ab3749dea','Invoice',29,'33',[ref(e,S2,7,'406','rowid','Record ID')],1),cond(m,M1,13,'400','6aaa2b81e54d2a34fa4e022d','Product',29,'7',en=1)]]}]})
    N2='Do its taxes follow now?'; g=code(f,m,N2,dict(fp=f'${e}-{FPID}$',cc=f'${e}-{CC}$',total=f'${e}-{TOT}$',home=f'${a}-{HID}$',ids=f'${m}-rowid$',keys=f'${m}-6ac340af5e337edf2bf1c29d$',totals=f'${m}-6aad1437bd43f55762c758b0$'),C2,dict(fp='2',cc='SG',total='540',home='1',ids='["a"]',keys='["|2"]',totals='["500"]'))
    q=branch(f,g,'Do they all follow?','Not yet',[[cond(g,N2,14,'102','more','more',2,'1',[dict(value='yes')],at=12)]],'Yes')
    h=f.add(q[0],DELAY,'A little longer'); f.set(h,secs(fixed='20')); f._read(); return f
if __name__=='__main__':
    J=json.load(open(P)) if os.path.exists(P) else {}; what=sys.argv[1]
    if what=='build':
        f=Flow(W,'E2E-NEW-B3',lane='repair'); st=f.rows[0]['id']
        try:
            x=f.add(st,SUB,SX,ws=INV); f.set(x,{'appId':INV,'appType':8,'selectNodeId':st,'executeType':3,'subProcessId':J.get('sub',''),'subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000}); u=f.d(x)['subProcessId']; J.update(sub=u,step=x); json.dump(J,open(P,'w')); say('SUB',u)
            g=mk(u)
            if len(g.nodes)==1: sub(g)
            g.show(); ok,t=g.check(); say('sub valid',ok,'' if ok else t[:700])
            if ok: r=_wf.publish(s,u,True); say('sub published',(r or {}).get('isPublish'),wf_info(u))
            f._read(); f.show(); say('differs:',list(f.diff(quiet=True))); ok,t=f.check(); say('Confirm valid',ok,'' if ok else t[:500])
        except BaseException as e:
            import traceback; traceback.print_exc(limit=3); f.drop(); raise SystemExit(1)
        say('Confirm stays a draft: now publish or drop')
