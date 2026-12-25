from fixlib import *
from fixlib import _fn
W='6b2cc694ffa867db9105f652'
mow=Sheet('Manufacturing Orders'); st=mow.c('State'); print([(o['key'],o['value']) for o in st['options'] if not o.get('isDeleted')])
key={o['value']:o['key'] for o in st['options']}; rr=mow.c('Reordering Rule')['controlId']; ref=mow.c('Reference')['controlId']
f=Flow(W,'MRP-B12','purchase')
try:
    z=f.d('Its line'); src=(z['filters'][0]['conditions'] if z.get('filters') else z['conditions'])[0][0]
    n=f.add('Its supply transfer',MANY,'Its open manufacturing orders',None,'400',mow.id)
    def cond(fid,name,t,cid,vals): 
        c={k:v for k,v in copy.deepcopy(src).items() if k!='advancedSetting'}; c.update(nodeId=n,nodeName='Its open manufacturing orders',nodeType=13,actionId='400',filedId=fid,filedValue=name,filedTypeId=t,conditionId=cid,conditionValues=vals); return c
    rel=cond(rr,'Reordering Rule',29,'33',src['conditionValues'])
    def ne(v): return cond(st['controlId'],'State',11,'10',[{'nodeId':'','nodeName':'','controlId':'','controlName':'','value':{'key':key[v],'value':v}}])
    f.set(n,{'appId':mow.id,'appType':1,'filters':[{'spliceType':1,'conditions':[[rel,ne('Done'),ne('Cancelled')]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'numberFieldValue':{'fieldValue':'100'},'executeType':2})
    d=_fn.get_node_detail(s,W,n,MANY); d=d.get('data',d); print('stored',{k:d.get(k) for k in('appId','executeType','actionId')},[[(c['filedValue'],c['conditionId'],[(v.get('nodeName'),v.get('controlId'),v.get('value')) for v in c['conditionValues']]) for c in g] for b in d['filters'] for g in b['conditions']])
    def c(d):
        x="mo=t(input.mo),tr="; assert x in d['code']
        d['code']=d['code'].replace(x,"mos=t(input.mos).match(/[^\\s,;\"'\\[\\]]+/g)||[],mo=mos.join(', ')||t(input.mo),tr=",1)
        y="mo?'the manufacturing order '"; assert y in d['code']; d['code']=d['code'].replace(y,"mo?(mos.length>1?'the manufacturing orders ':'the manufacturing order ')",1)
        z="Change or cancel it if"; assert z in d['code']; d['code']=d['code'].replace(z,"Change or cancel '+(!po&&mos.length>1?'them':'it')+' if",1)
        d['inputDatas'].append({'name':'mos','value':f'${n}-{ref}$','type':None,'nodeId':''})
    f.set('What is to be done?',c); print(f.code('What is to be done?')[-900:])
    f.diff()
    f.publish(['Its open manufacturing orders','What is to be done?'],'The notice names every open manufacturing order made for the operation, not only the last')
except BaseException as x:
    print('ERR',repr(x)[:600]); f.drop()
