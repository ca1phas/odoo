import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); ARG=sys.argv[1:]; sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/b22b.py').read().split("if __name__")[0])
TRK='6b2e23fbbb0a1fd6d9c6e11d'; BL='6b200b8a6833155b66a63a1a'; SUBW='6b2a022dffa867db9116646b'
raw=fn.get_nodes(s,SUBW); q0=[r for r in fn.summarize_flow_nodes(raw,SUBW)['nodes'] if r['name']=='The components of the bill'][0]
sd=(lambda d:d.get('data',d))(fn.get_node_detail(s,SUBW,q0['id'],MANY))
print(json.dumps(sd['filters'])[:1500]); print(sd.get('sorts'))
CODE3='''// '1' when a component of the bill has lots or serial numbers: without the manufacturing order nobody knows which ones come back.
// In: tracking (how each component is tracked, one value per bill line).
var t = input.tracking; if (t === undefined || t === null) t = ''; if (typeof t !== 'string') t = JSON.stringify(t);
output = { tracked: /d36d1a50-fe71-4740-bb56-f0cea3a35b7b|6b007aa7-9beb-499b-a879-34994f220fdf|By Lots|By Unique Serial Number/.test(t) ? '1' : '0' };
'''
f=Flow('6b2a005de4b29d3f7d1f9b31','MRP-B22','mrp')
try:
    bom=f.id('The bill of material')
    q=f.add(bom,MANY,'The components of the bill',action='400',ws=BL)
    old=[v for g in sd['filters'][0]['conditions'] for c in g for v in c['conditionValues']][0]; print('old value',old.get('nodeId'),old.get('controlId'),old.get('nodeName'))
    fl=json.loads(json.dumps(sd['filters']).replace(q0['id'],q).replace(old['nodeId'],bom))
    for F in fl:
        for g in F['conditions']:
            for c in g:
                c['nodeName']='The components of the bill'
                for v in c['conditionValues']: v['nodeName']='The bill of material'
    f.set(q,{'appId':BL,'appType':1,'actionId':'400','executeType':2,'filters':fl,'sorts':sd.get('sorts') or []})
    c=put(f,q,'Do its components have lots or serial numbers?',[('tracking',f'${q}-{TRK}$')],{'tracking':'["d36d1a50-fe71-4740-bb56-f0cea3a35b7b"]'},CODE3)
    had=set(f.nodes); b=f.add(c,BRANCH,'Is a manufacturing order needed?',extra={'gatewayType':2,'moveType':1}); f._read()
    ps=f.raw['flowNodeMap'][b]['flowIds']; print([(p,f.raw['flowNodeMap'][p].get('nextId')) for p in ps])
    first=[p for p in ps if f.raw['flowNodeMap'][p].get('nextId')][0]; sec=[p for p in ps if p!=first][0]
    def cond(v): return [[{'nodeId':c,'nodeType':14,'appType':12,'actionId':'102','filedId':'tracked','filedValue':'tracked','filedTypeId':2,'enumDefault':0,'conditionId':'1','conditionValues':[{'value':v}]}]]
    f.set(first,lambda d:d.update(name='No, no component has lots',operateCondition=cond('0'),conditions=cond('0')))
    f.set(sec,lambda d:d.update(name='Yes'))
    old=f.d('Nothing chosen'); nn=f.add(sec,CC,'Its components have lots or serial numbers')
    def nt(d):
        nm=d.get('name'); keep={k:v for k,v in old.items() if k not in('name','flowNodeList','appList','controls')}; d.update(keep); d['name']='Its components have lots or serial numbers'
        for k in('content','sendContent','title'):
            if d.get(k)=='Choose a manufacturing order or a bill of material.': d[k]='Please specify a manufacturing order. Components of this bill have lots or serial numbers, and the order says which ones come back.'
    f.set(nn,nt); x=f.d(nn); print({k:v for k,v in x.items() if isinstance(v,str)}, json.dumps(x.get('accounts'),ensure_ascii=False)[:300]); print(json.dumps(old.get('accounts'),ensure_ascii=False)[:300])
    f.show(); print(f.check()[1][-300:]); print(list(f.diff(quiet=True)))
    if 'go' in ARG: f.publish(['The components of the bill','Do its components','Is a manufacturing order needed?','No, no component','Yes','Its components have lots',''][:-1],'an order with only a bill is refused, before anything moves, when a component has lots or serial numbers')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
