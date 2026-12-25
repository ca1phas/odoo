from fixlib import *
f=Flow('6afbeb761a2680294a38518f','WMS-B9','wms3'); N='Lot from name - the lot as it now is'
try:
    f.set('Lot from name - create lot',{'executeType':2})
    e=f.d('Lot from name - existing lot')
    n=f.add('Lot from name - create lot',SEARCH,N,None,action='406',ws='6ac3227691143e1169ecc09f')
    def ch(d):
        c=copy.deepcopy(e['conditions'])
        for g in c:
            for k in g: k['nodeId']=n; k['nodeName']=N
        d.update({'conditions':c,'sorts':e.get('sorts') or [],'executeType':1})
    f.set(n,ch)
    def lk(d): d['fields'][0].update({'nodeId':n,'nodeName':N,'nodeTypeId':7,'nodeActionId':'406','sureNodeId':n})
    f.set('Lot from name - link new lot',lk)
    d=f.d(n); print(d.get('executeType'),[[(k['filedValue'],k['conditionId'],[(v['nodeName'],v['controlName']) for v in k['conditionValues']]) for k in g] for g in d['conditions']]); print(f.d('Lot from name - create lot').get('executeType'))
    f.show(); f.publish([N,'create lot','link new lot'],'two lines with the same new number get the same lot: the second line takes the lot the first one made')
except BaseException as x:
    print('ERR',repr(x)[:600]); f.drop()
