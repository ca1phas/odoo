import sys; GO='go' in sys.argv; sys.path.insert(0,'tmp-mrp')
from rl import *
from fixlib import _fn,_wf
L=json.load(open('tmp-mrp/live.json'))
CH='6b2b292cffa867db91e36ac3'; PA='6b2b28c6ffa867db91e366e1'; BOM='6b200b77050e3b2a11d0d347'; BL='6b200b8a6833155b66a63a1a'; ST='6b2b292cffa867db91e36ac5'; PV='6038a1cbf18158039fb40e68'
KIT='57baace2'
fb=next(n for n in L['6b200c3e7550ca82e61f0a0a']['nodes'] if n['name']=='Its first active bill of materials')
JS='''// Is the component a set (a product with a bill of materials of type Kit)? Then the parts of the set are taken instead of it, how many times, and under which name.
// In: bill (record id of the set's bill, empty when it is no set), line (record id of this line), chain (the lines above it, each with a / behind it), qty (on the line),
//   factor (how many times the bill above is made), size and billSize (absolute quantity of the line's unit and of the set's bill's unit), billQty (the quantity the set's bill is for).
// Out: set '1' or '0'; factor for the parts; chain for the parts; key, the name of this line on the order. A set that is found inside itself is not taken apart again.
function one(v) { if (Array.isArray(v)) return one(v[0]); var s = v === undefined || v === null ? '' : String(v).trim();
  if (s.charAt(0) === '[' && s.charAt(s.length - 1) === ']') { try { var j = JSON.parse(s); if (Array.isArray(j)) return one(j[0]); } catch (e) {} } return s; }
function num(v) { var n = parseFloat(one(v).replace(/[^0-9.eE\\-]/g, '')); return isNaN(n) ? 0 : n; }
var line = one(input.line), chain = one(input.chain), again = ('/' + chain).indexOf('/' + line + '/') >= 0;
var by = num(input.factor) * num(input.qty) * (num(input.size) || 1) / (num(input.billSize) || 1) / (num(input.billQty) || 1);
output = { set: one(input.bill) && !again ? '1' : '0', factor: String(Number(by.toPrecision(12))), chain: chain + line + '/', key: chain + line };
'''
INP=lambda bill:[('bill',f'${bill}-rowid$'),('line',f'${ST}-rowid$'),('chain',f'${PV}-chain$'),('qty',f'${ST}-6b200b8a050e3b2a11d0d37a$'),('factor',f'${PV}-factor$'),('size',f'${ST}-6b2b5e9e60452c88e556ed68$'),('billSize',f'${bill}-6b2b5e9a4c38d63d3e808983$'),('billQty',f'${bill}-6b200b777b41a95eb722be22$')]
f=Flow(CH,'MRP-B14','mrp')
try:
    v=_wf.get_process_config(s,CH)['processVariables']
    if not any(x['controlId']=='chain' or x['controlName']=='chain' for x in v):
        n=dict(v[0],controlId='chain',controlName='chain',desc='chain'); r=_wf.save_process_config(s,CH,{'isSaveVariables':True,'processVariables':v+[n]}); print('var',str(r)[:200])
    v=_wf.get_process_config(s,CH)['processVariables']; cid=[x['controlId'] for x in v if x['controlName']=='chain'][0]; print([ (x['controlId'],x['controlName']) for x in v]); PVC=cid
    pl=f.id('The product of the line'); d0=f.d(pl)
    tp=f.add(pl,ACTION,'Its product',action='20',ws='6aa90c161204328eb1af1b82')
    fl0=copy.deepcopy(d0['fields']); fl0[0]['fieldId']='6aa90c7d4a22ad87b728e9f0'
    f.set(tp,{'appId':'6aa90c161204328eb1af1b82','appType':1,'actionId':'20','selectNodeId':pl,'fields':fl0,'executeType':2})
    q=f.add(tp,SEARCH,'The bill of its set',action='406',ws=BOM)
    fl=copy.deepcopy(fb['d']['filters'])
    for F in fl:
        for g in F['conditions']:
            for c in g:
                c['nodeId']=q; c['nodeName']='The bill of its set'
                for x in c.get('conditionValues') or []:
                    if x.get('nodeName')=='Its product template': x.update(nodeId=tp,nodeName='Its product',nodeType=6,actionId='20')
                    elif x.get('nodeName')=='The product': x.update(nodeId=pl,nodeName='The product of the line',nodeType=6,actionId='20')
                    elif isinstance(x.get('value'),dict): x['value']={'key':next(o['key'] for o in KITO if o['value']=='Kit'),'value':'Kit'} if 0 else x['value']
    kk=[x for F in L['6b2aa8efffa867db917acd40']['nodes'] if F['name']=='Its kit bill of materials' for G in F['d']['filters'] for g in G['conditions'] for c in g if c['filedValue']=='BoM Type' for x in c['conditionValues']]
    for F in fl:
        for g in F['conditions']:
            for c in g:
                if c['filedValue']=='BoM Type': c['conditionValues']=copy.deepcopy(kk)
    f.set(q,{'appId':BOM,'appType':1,'actionId':'406','executeType':2,'filters':fl,'sorts':fb['d']['sorts']})
    c=f.add(q,CODE,'Is it a set?',action='102')
    inp=[(k,x.replace(f'-chain$',f'-{PVC}$')) for k,x in INP(q)]
    f.set(c,lambda d:d.update(code=JS,inputDatas=[{'name':k,'value':x} for k,x in inp],maxRetries=1))
    t={'bill':'','line':'L1','chain':'','qty':'1','factor':'2','size':'1','billSize':'1','billQty':'1'}
    r=_fn.test_code(s,CH,c,JS,[{'name':k,'value':t[k]} for k,_ in inp],action_id='102'); print([(x['controlId'],x['value']) for x in r['data']['controls']])
    b=f.add(c,BRANCH,'What does the order take?',extra={'gatewayType':2,'moveType':1}); f._read()
    ps=f.raw['flowNodeMap'][b]['flowIds']; nx=lambda p:f.raw['flowNodeMap'][p].get('nextId')
    first=[p for p in ps if nx(p) and nx(p)!='99'][0]; sec=[p for p in ps if p!=first][0]
    cond=lambda v:[[{'nodeId':c,'nodeType':14,'appType':12,'actionId':'102','filedId':'set','filedValue':'set','filedTypeId':2,'enumDefault':0,'conditionId':'1','conditionValues':[{'value':v}]}]]
    f.set(first,lambda d:d.update(name='The component itself',operateCondition=cond('0'),conditions=cond('0')))
    f.set(sec,lambda d:d.update(name='The parts of the set'))
    m=f.add(sec,MANY,'The lines of the set',action='400',ws=BL)
    pn=next(n for n in L[PA]['nodes'] if n['name']=='The lines of the bill'); fl=copy.deepcopy(pn['d']['filters'])
    for F in fl:
        for g in F['conditions']:
            for x in g:
                x['nodeId']=m; x['nodeName']='The lines of the set'
                for y in x.get('conditionValues') or []:
                    if y.get('nodeId'): y.update(nodeId=q,nodeName='The bill of its set',nodeType=7,actionId='406')
    f.set(m,{'appId':BL,'appType':1,'actionId':'400','executeType':2,'filters':fl,'sorts':pn['d']['sorts']})
    pc=next(n for n in L[PA]['nodes'] if n['name']=='A component for each line of the bill')['d']
    sp=f.add(m,SUB,'A component for each line of the set')
    fields=copy.deepcopy(pc['fields'])
    val={'order':f'${PV}-order$','factor':f'${c}-factor$','run':f'${PV}-run$'}
    for x in fields: x['fieldValue']=val[x['fieldId']]
    e=copy.deepcopy(fields[0]); e.update(fieldId=PVC,desc='chain',fieldValue=f'${c}-chain$'); fields.append(e)
    f.set(sp,{'appId':BL,'appType':1,'selectNodeId':m,'executeType':pc['executeType'],'subProcessId':CH,'subProcessName':pc['subProcessName'],'nextExecute':True,'fields':fields})
    def key(d):
        n=0
        for F in d.get('filters') or []:
            for g in F['conditions']:
                for x in g:
                    if x['filedId']=='6b2b28234c38d63d3e7f9a62': x['conditionValues']=[{'nodeId':c,'nodeName':'Is it a set?','nodeType':14,'appType':12,'actionId':'102','controlId':'key','controlName':'key','sourceType':0,'value':None,'type':None}]; n+=1
        assert n==1
    f.set('Its line on the order',key)
    def addk(d):
        x=next(x for x in d['fields'] if x['fieldId']=='6b2b28234c38d63d3e7f9a62'); print('was',x.get('nodeName'),x.get('fieldValueId'),x.get('fieldValue'))
        x.update(fieldValue=f'${c}-key$',nodeId='',nodeAppId='',fieldValueId='',nodeAppType=0,nodeName='',fieldValueName='',nodeTypeId=0,nodeActionId='',sureNodeId='')
    f.set('Add the component',addk)
    f.show(); print(f.check()[1][-500:]); print(list(f.diff(quiet=True)))
    if GO: f.publish(['Its product','The bill of its set','Is it a set?','What does the order take?','The component itself','The parts of the set','The lines of the set','A component for each line of the set','Its line on the order','Add the component','Subprocess'],'a component that is a set (bill of type Kit) is taken apart: its parts come on the order, sets in sets too')
    else: f.drop()
except BaseException as e: import traceback; traceback.print_exc(); f.drop()
