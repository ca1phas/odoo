import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); ARG=sys.argv[1:]; sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/b22b.py').read().split("if __name__")[0])
W2='6afbeb761a2680294a38518f'; raw=fn.get_nodes(s,W2)
cur=[r for r in fn.summarize_flow_nodes(raw,W2)['nodes'] if r['name']=='Lot from name - current lot'][0]
cd=(lambda d:d.get('data',d))(fn.get_node_detail(s,W2,cur['id'],cur['type'])); cd={k:v for k,v in cd.items() if k not in HEAVY}
print('CUR',json.dumps({k:v for k,v in cd.items() if v not in(None,'',[],{})},ensure_ascii=False)[:900])
CODE2='''// '1' when every detailed operation planned for the product takes the lot or serial number the unbuild order names, or when it names none.
function A(v){if(v===undefined||v===null||v==='')return [];if(Array.isArray(v))return v;try{var j=JSON.parse(v);return Array.isArray(j)?j:[j];}catch(e){return String(v).split(',');}}
function nm(v){if(v===undefined||v===null)return '';if(typeof v==='object'){if(Array.isArray(v))return v.length?nm(v[0]):'';return String(v.name||'').trim();}var t=String(v).trim();return t==='[]'||t==='null'?'':t;}
var lot=nm(input.lot),l=A(input.lots).map(nm);
output={ok:!lot||(l.length>0&&l.every(function(x){return x===lot;}))?'1':'0'};
'''
f=Flow('6b2a022dffa867db9116646b','MRP-B21','mrp')
try:
    st='6b2a022dffa867db9116646d'; print('PATH',json.dumps(f.d('6b2a023efde3866cd8f074f4').get('conditions'),ensure_ascii=False)[:900])
    a=f.add('The transfer, when all of it is reserved',ACTION,'The lot the order names',action='20',ws='6ac3227691143e1169ecc09f')
    c0=json.loads(json.dumps({k:v for k,v in cd.items() if k!='name'}).replace(raw['startEventId'] if 'startEventId' in raw else '6afbeb761a2680294a385190',st)); 
    for x in c0.get('fields') or []:
        if x.get('fieldId')=='6ac327555e337edf2bf1bfaa': x['fieldId']='6b2de9a24c38d63d3e83c091'
    c0=json.loads(json.dumps(c0).replace('6ac327555e337edf2bf1bfaa','6b2de9a24c38d63d3e83c091').replace(LINE,'6b29ff7360452c88e554e7f3')); f.set(a,c0)
    q=f.add(a,MANY,'The detailed operations of the product',action='400',ws=LINE)
    fl=json.loads(json.dumps(EXC).replace('6b2a493ffde3866cd818b46a',q).replace('6b0f81ded8ba16a402f3b624',f.id("The product's stock move (Draft)")))
    f.set(q,{'appId':LINE,'appType':1,'actionId':'400','filters':fl,'sorts':[{'controlId':'ctime','isAsc':True}]})
    c=put(f,q,'Is it the lot of the order?',[('lot',f'${a}-6ac322ae6f62fbbb4fe6e61f$'),('lots',f'${q}-6ac327555e337edf2bf1bfaa$')],{'lot':'A','lots':'["A","B"]'},CODE2)
    def pc(d):
        cs=copy.deepcopy(d.get('conditions') or d.get('operateCondition')); assert len(cs)==1
        cs[0].append({'nodeId':c,'nodeType':14,'appType':12,'actionId':'102','filedId':'ok','filedValue':'ok','filedTypeId':2,'enumDefault':0,'conditionId':'1','conditionValues':[{'value':'1'}]}); d['operateCondition']=cs; d.pop('conditions',None)
    f.set('6b2a023efde3866cd8f074f4',pc); print('PATH2',[[(x['nodeName'],x['filedValue'],x['conditionId'],[(v.get('value')) for v in x['conditionValues']]) for x in g] for g in f.d('6b2a023efde3866cd8f074f4')['conditions']])
    print(re.findall(r'(canPublish.*|code .*|nodeId .*|message .*)',f.check()[1]))
    if 'go' in ARG: print(list(f.diff(quiet=True))); f.publish(['The lot the order names','The detailed operations of the product','Is it the lot of the order?','Yes',"Make the components' transfer (Draft)","The lot to take apart"],'too little of the named lot counts as not enough in stock, so no other lot is taken')
    else: f.drop()
except Exception as e: print('ERR',repr(e)[:900]); f.drop()
