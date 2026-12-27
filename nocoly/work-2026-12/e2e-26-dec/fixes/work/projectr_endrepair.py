"""a refused End Repair says which parts are missing, and does not name Inventory's backorder buttons   python3 fixes/work/projectr_endrepair.py try | draft | set"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
ER='6b20184f9f49f7a967fdfc0d'; VA='6ac5a9a7a7d67805999c1b2e'; SM=ws_id('Stock Moves'); TRF,PRD,DEM,QTY='6ac327555e337edf2bf1bf5c','6ac327555e337edf2bf1bf62','6ac322a60e590eb436fe2d92','6ac322a60e590eb436fe2d93'
CODE_="""// What to tell who pressed End Repair when the parts could not be taken out of stock.
// In: repair (its reference), move (the reference of its parts transfer), says (Inventory's message), names, asked, there (the parts, how many are needed and how many are reserved, in the same order). Out: text.
function cells(v) {
  if (v === undefined || v === null) return [];
  if (Object.prototype.toString.call(v) === '[object Array]') return v;
  var s = String(v).trim();
  if (!s) return [];
  if (s.charAt(0) === '[') { try { var j = JSON.parse(s); if (Object.prototype.toString.call(j) === '[object Array]') return j; } catch (e) {} }
  return [s];
}
function one(v) { var c = cells(v)[0]; return c === undefined || c === null ? '' : String(c.name || c).trim(); }
function num(v) { return Number(String(v === undefined || v === null ? '' : v).replace(/,/g, '')) || 0; }
var repair = one(input.repair) || 'The repair', move = one(input.move), says = one(input.says), n = cells(input.names), a = cells(input.asked), t = cells(input.there), missing = [];
for (var i = 0; i < a.length; i++) if (num(t[i]) < num(a[i]) - 0.0001) missing.push((one([n[i]]) || 'a part') + ' (' + num(t[i]) + ' of ' + num(a[i]) + ')');
output = { text: /^not everything/i.test(says) || missing.length           // Inventory's words name buttons that a transfer has and a repair has not
  ? repair + ' was not ended: ' + (missing.length ? 'not all of its parts are there yet: ' + missing.slice(0, 8).join(', ') + (missing.length > 8 ? ' and ' + (missing.length - 8) + ' more' : '') : 'not all of its parts are there yet') + '. When they are in stock, open ' + (move ? 'the parts transfer ' + move : 'its parts transfer') + ' and press Check Availability, then press End Repair again. Or change the parts of the repair.'
  : repair + ' was not ended: its parts could not be taken out of stock.' + (says ? ' Inventory says: ' + says : '') };
"""
S1='The parts and how many are there'; S2='What is missing for the repair'
def end(go):
    f=Flow(ER,'END-REPAIR',lane='projectr')
    try:
        order=[r['id'] for r in f.rows]; nd=f.id('Not done'); prev=order[order.index(nd)-1]; assert f.nodes[prev]['type']==PATH and f.nodes[prev]['name'].startswith('No'),f.nodes[prev]; old=f.det[nd]['sendContent']; rep,msg=re.findall(r'\$[^$]+\$',old); say(rep,msg); ptr=msg.strip('$').split('-')[0]; assert f.nodes[ptr]['name']=='The parts transfer after validation'
        q=f.add(prev,MANY,S1,action='400',ws=SM); like=[i for i,d in f.det.items() if f.nodes[i]['type']==SEARCH and f.nodes[i]['name']=='A part that is not in line with stock'][0]
        cond=dict(nodeId=q,nodeName=S1,nodeType=MANY,appType=1,actionId='400',filedId=TRF,filedValue='Transfer',sourceType=0,filedTypeId=29,enumDefault=1,conditionId='33',conditionValues=[dict(nodeId=ptr,nodeName='The parts transfer after validation',nodeType=SEARCH,appType=1,actionId='406',controlId='rowid',controlName='Record ID',sourceType=0)])
        f.set(q,dict(appId=SM,appType=1,actionId='400',numberFieldValue=dict(fieldValue='100'),executeType=0,filters=[dict(spliceType=2,conditions=[[cond]])]))
        c=f.add(q,CODE,S2,action='102'); I=lambda k,v:dict(name=k,value=v,type=None,nodeId='')
        f.set(c,dict(actionId='102',code=CODE_,maxRetries=1,inputDatas=[I('repair',rep),I('says',msg),I('names',f'${q}-{PRD}$'),I('asked',f'${q}-{DEM}$'),I('there',f'${q}-{QTY}$')])); f.results(c,{'repair':'RO/1','says':'Not everything is done.','names':'["Pump"]','asked':'["2"]','there':'["1"]'})
        f.set(nd,{'sendContent':f'${c}-text$'}); f.show() if not go else None
        if go: f.publish([S1,S2,'Not done'],'A refused End Repair names the parts that are missing')
        else: f.diff(quiet=True); ok,t=f.check(); say('valid',ok,'' if ok else t[:600]); f.drop()
    except BaseException as e: say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
def text():
    f=Flow(ER,'END-REPAIR',lane='projectr')
    try: 
        d=f.d(S2); k=[x for x in d['inputDatas'] if x['name']!='move']; ptr=[x['value'] for x in k if x['name']=='says'][0].strip('$').split('-')[0]; k.append(dict(name='move',value=f'${ptr}-6ac313b75e337edf2bf1ba04$',type=None,nodeId=''))
        f.set(S2,{'code':CODE_,'inputDatas':k}); f.results(S2,{'repair':'RO/1','says':'Not everything is done.','names':'["Pump"]','asked':'["2"]','there':'["1"]'}); f.publish([S2],'A refused End Repair names the parts that are missing, whatever Inventory says')
    except BaseException as e: say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
def inv(go):
    """Inventory's own question is not sent when the transfer is the parts transfer of a repair: End Repair tells it in its own words"""
    f=Flow(VA,'END-REPAIR',lane='projectr')
    try:
        g='6b2d545fbecccd95cf62e8e6'; assert f.nodes[g]['type']==PATH; d=f.d(g); assert len(d['conditions'])==1 and len(d['conditions'][0])==1; rec='6ac5aa3ea7d67805999c319e'; r=f.nodes[rec]
        cond=dict(nodeId=rec,nodeName=r['name'],nodeType=r['type'],appType=1,actionId=str(r.get('action') or ''),filedId='6b2e2901ee32e0febcf52246',filedValue='Repairs',sourceType=0,filedTypeId=29,enumDefault=2,conditionId='32',conditionValues=[])
        new=[d['conditions'][0]+[cond]]; f.set(g,dict(name='Asked for by hand, and no parts of a repair',conditions=new,operateCondition=new))
        if go: f.publish(['Asked for by hand, and no parts of a repair'],"Inventory's question about a backorder is not sent for the parts of a repair")
        else: f.diff(quiet=True); ok,t=f.check(); say('valid',ok,'' if ok else t[:600]); f.drop()
    except BaseException as e: say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
if 'try' in sys.argv:
    J='''const code=require('fs').readFileSync(0,'utf8');for(const i of [{repair:'WH/RO/00012',move:'WH/REP/00031',says:'Not everything is done. Press Create Backorder to keep the rest',names:'["Pump","Seal"]',asked:'["1","2"]',there:'["0","2"]'},{repair:'RO',says:'Not everything is done.',names:['Pump','Seal'],asked:['1','2'],there:['','1']},{repair:'RO',says:'Quantities: Nothing to validate',names:[],asked:[],there:[]},{repair:'RO',says:'',names:[],asked:[],there:[]}]){console.log('-',new Function('input','var output;'+code+';return output;')(i).text)}'''
    say(subprocess.run(['node','-e',J],input=CODE_,capture_output=True,text=True).stdout)
if 'draft' in sys.argv or 'set' in sys.argv: end('set' in sys.argv)
if 'text' in sys.argv: text()
if 'draft-inv' in sys.argv or 'set-inv' in sys.argv: inv('set-inv' in sys.argv)
