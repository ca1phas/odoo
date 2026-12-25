import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6b200c3e7550ca82e61f0a0a','MRP-B17','mrp')
N='Its first active bill of materials'; B='6b200c4b7550ca82e61f0a53'
try:
    sd=f.d('The product is set'); print('START',json.dumps({k:sd.get(k) for k in('triggerId','assignFieldIds','operateCondition')},ensure_ascii=False)[:1500])
    pd=f.d('The product (SEARCH' if 0 else '6b200c4b7550ca82e61f0a52'); print('PRODUCT',json.dumps(pd.get('filters'),ensure_ascii=False)[:900])
    def ch(d):
        import copy
        a=d['filters'][0]['conditions'][0]
        v=[c for c in a if c['filedId']=='6b200b777b41a95eb722be1d'][0]; print('VAR',v['conditionId'],v['conditionValues'])
        t=[c for c in a if c['filedId']=='6b200b777b41a95eb722be1b'][0]
        g=copy.deepcopy(a)
        for c in g:
            if c['filedId']=='6b200b777b41a95eb722be1d':
                c['conditionId']='33'; cv=copy.deepcopy(t['conditionValues'][0]); cv['nodeId']='6b200c4b7550ca82e61f0a52'; cv['nodeName']='The product'; c['conditionValues']=[cv]
        d['filters']=[{**d['filters'][0],'spliceType':2},{'spliceType':2,'conditions':[g]}]
        if 'nosort' not in sys.argv: d['sorts']=[{'controlId':'6b200b777b41a95eb722be25','isAsc':True},{'controlId':'6b200b777b41a95eb722be1d','isAsc':False}]
    f.set(N,ch)
    d=f.d(N); print(d['sorts'],[(b['spliceType'],[[ (c['filedValue'],c['conditionId'],[ (x['nodeName'],x['controlId']) for x in c['conditionValues']]) for c in g] for g in b['conditions']]) for b in d['filters']])
    if len(sys.argv)>1: f.publish([N],'the bill of the variant itself is found too, and goes before the general one when the sequence is the same')
    else: f.drop()
except Exception as e: print('ERR',repr(e)[:800]); f.drop()
