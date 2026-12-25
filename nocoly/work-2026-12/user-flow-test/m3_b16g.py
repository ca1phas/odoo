from fixlib import *
FL='6b2e442bee32e0febcf5368d'
for i in open('m3_b16m.id').read().split(','):
    f=Flow(i,'MRP-B16','mrp2')
    try:
        def ch(d):
            d['execute']=True
            for b in d['filters']:
                for g in b['conditions']: g[:]=[c for c in g if c['filedId']!=FL]
        f.set('Its open orders',ch); d=f.d('Its open orders'); print([(b['spliceType'],[[(c['filedValue'],c['conditionId'],[(v.get('nodeId','')[-4:],v.get('controlId'),(v.get('value') or {}).get('value') if isinstance(v.get('value'),dict) else v.get('value')) for v in c['conditionValues']]) for c in g] for g in b['conditions']]) for b in d['filters']])
        f.publish(['Its open orders'],'the mark itself is not a condition any more')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
