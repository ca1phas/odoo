"""E2E-NEW-B33, step 3: publish the line step; the workflow that makes the delivery marks the order while it works; the one that follows the lines leaves the order alone meanwhile, and looks again at its end"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
ID='E2E-NEW-B33'; LANE='salesx'; ORDERS='6ab09897e43d174ab3752d7b'; LINES='6ab0c740e43d174ab37535b2'; CHECK='6b10b5bb7b41a95eb71fd7c5'
B='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33/'; MARK=json.load(open(B+'ids.json'))['mark']; RUN='$'+SYS+'-instanceId$'
p=Flow.__new__(Flow); p.wid='6b2a9e29f628c04aa3aee1be'; p._read()
def fld(like,fid,alias,desc,val=None):
    x=copy.deepcopy(next(d for d in p.det.values() if d.get('name')==like)['fields'][0]); x.update(fieldId=fid,alias=alias,desc=desc)
    if val is not None: x['fieldValue']=val
    return x
setmark=lambda:fld('This run names itself',MARK,'x_delivery_busy','Set while the delivery of the order is being made.',RUN)
clear=lambda:fld('The order is free for the next run',MARK,'x_delivery_busy','Set while the delivery of the order is being made.')
ask=lambda:fld('This run names itself',CHECK,'x_delivery_check','',RUN)
def names(f): return [(r['depth'],r['name']) for r in f.rows]

def resume(wid,bak):
    b=json.load(open(FIX+'/backup/'+bak)); f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.replaced=wid,ID,LANE,set(); lock(wid,ID,LANE); f.info=b['info']; f.before=b['details']; f.backup=FIX+'/backup/'+bak; f._read(); f.added={i for i in f.nodes if i not in f.before}; return f
def rowid(n,nm,st): return cond(n,nm,7,'406','rowid','Record ID',2,'1',[ref(st['id'],st['name'],0,'','rowid','Record ID')])
if 'line' in sys.argv:
    f=resume('6afaa3c41a2680294a2ad934','6afaa3c41a2680294a2ad934.27144003.json')
    f.publish(['An operation the line has already','Has the line one already?','No: it gets one','Yes: nothing to do'],'looks right before it makes an operation whether the order line has one already, and then makes none')
if 'follow' in sys.argv:
    f=Flow('6b10b5cd406cffbe8a9f893f',ID,LANE); st=f.rows[0]; OR='The order, when nothing came after'; o=f.id(OR); G='Its goods lines'; SU='One line after the other'
    old=f.d(OR)['conditions'][0]; chk=next(x for x in old if x['filedId']==CHECK); sta=next(x for x in old if x['filedValue']=='Status')
    f.set(OR,lambda d:d.update(conditions=[[x for x in d['conditions'][0] if x['filedId']!=CHECK]]))
    SRC="""// Is the delivery of this order still being made by the run that its confirmation started? That run writes its own id on the order (Delivery Being Made) and takes it off at its end;
// then it asks for this look again when a line was changed meanwhile. The first 8 characters of a run id are its start in seconds. A mark older than two hours is one of a run that failed. ES5.
function sec(v){v=String(v===undefined||v===null?'':v).trim();return /^[0-9a-f]{24}$/i.test(v)?parseInt(v.slice(0,8),16):0;}
var busy=sec(input.busy),me=sec(input.run);
output={go:!busy||me-busy>7200?'1':'0'};
"""
    c=code(f,OR,'Is its delivery still being made?',{'busy':f'${o}-{MARK}$','run':RUN},SRC,{'busy':'','run':'6b30a5a3fde3866cd83089d1'})
    g,pp=branch(f,c,'May its lines be looked at now?',[('Yes',[[cond(c,'Is its delivery still being made?',14,'102','go','go',2,'1',[{'value':'1'}],at=12)]]),('No: the run that makes it asks again at its end',None)],move=True)
    def con(n,nm):
        a=copy.deepcopy(sta); b=copy.deepcopy(chk); b.update(conditionId='2',conditionValues=[ref(o,OR,7,'406',CHECK,'Delivery Check')])
        for x in(a,b): x.update(nodeId=n,nodeName=nm)
        return [rowid(n,nm,st),a,b]
    m=one(f,SU,'The order, when a change came meanwhile',ORDERS,con)
    g2,q=branch(f,m,'Did a change come meanwhile?',[('Yes: its lines once more',[[cond(m,'The order, when a change came meanwhile',7,'406','rowid','Record ID',2,'7')]]),('No',None)])
    l0=f.id(G) if G in [r['name'] for r in f.rows] else None; src=copy.deepcopy(f.det[l0]); n=f.add(q[0],MANY,'Its goods lines, once more',action='400',ws=LINES)
    keep=json.loads(json.dumps({k:src[k] for k in('appId','appType','actionId','filters','sorts','numberFieldValue','executeType') if k in src},ensure_ascii=False).replace(l0,n).replace('"nodeName": "Its goods lines"','"nodeName": "Its goods lines, once more"')); f.set(n,keep)
    z=f.d(SU); x=f.add(n,SUB,'One line after the other, once more',ws=LINES); f.set(x,{'appId':LINES,'appType':1,'selectNodeId':n,'executeType':2,'subProcessId':z['subProcessId'],'subProcessName':z['subProcessName'],'nextExecute':True,'fields':[],'executeAllCount':50000})
    f.show(); f.diff()
if 'make' in sys.argv:
    f=Flow('6afaa371714186313dc33390',ID,LANE); st=f.rows[0]
    a=f.add(st['id'],ACTION,'This run is making its deliveries',action='2',ws=ORDERS); f.set(a,{'appId':ORDERS,'appType':1,'actionId':'2','selectNodeId':st['id'],'fields':[setmark()]})
    g=f.id('Already has a delivery?'); b=f.add(g,ACTION,'Its deliveries are made',action='2',ws=ORDERS); f.set(b,{'appId':ORDERS,'appType':1,'actionId':'2','selectNodeId':st['id'],'fields':[clear()]})
    NM='Its lines are looked at, when one was changed meanwhile'; c=f.add(b,SEARCH,NM,action='421',ws=ORDERS)
    ck=dict(cond(c,NM,7,'421',CHECK,'Delivery Check',2,'7'),enumDefault=2); f.set(c,{'appId':ORDERS,'appType':1,'actionId':'421','executeType':2,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[dict(rowid(c,NM,st),actionId='421'),ck]]}],'fields':[ask()]})
    print([(r['depth'],r['name']) for r in f.rows][:3],[(r['depth'],r['name']) for r in f.rows][-4:]); f.diff()
if 'golive' in sys.argv:
    f=resume('6b10b5cd406cffbe8a9f893f','6b10b5cd406cffbe8a9f893f.27144125.json'); a,b=f.d('Its goods lines')if 0 else f.det[next(i for i,r in f.nodes.items() if r['name']=='Its goods lines')],f.d('Its goods lines, once more')
    strip=lambda d:re.sub(r'"nodeId": "[0-9a-f]*", "nodeName": "Its goods lines[^"]*"','N',json.dumps(d['filters'],ensure_ascii=False)); assert strip(a)==strip(b),'the two lists differ'; print('both lists ask for the same lines', len(a['filters'][0]['conditions'][0]))
    x,y=f.d(next(i for i,r in f.nodes.items() if r['name']=='One line after the other')),f.d('One line after the other, once more'); assert x['subProcessId']==y['subProcessId'] and x['executeType']==y['executeType'] and x['nextExecute']==y['nextExecute'],(y.get('subProcessId'),y.get('executeType')); print('selected',y.get('selectNodeId'))
    f.publish([n for n in f.diff(quiet=True)],'leaves the order alone while its delivery is being made (that run asks again at its end), goes on with the newest state instead of stopping when a second change came within ten seconds, and looks at the lines once more when one was changed during its work')
    f=resume('6afaa371714186313dc33390','6afaa371714186313dc33390.27144200.json'); d=f.diff(quiet=True); assert set(d)=={'This run is making its deliveries','Its deliveries are made','Its lines are looked at, when one was changed meanwhile'},d
    f.publish(list(d),'names itself on the order while it makes the deliveries, and asks at its end for a look at the lines when one was changed meanwhile')
