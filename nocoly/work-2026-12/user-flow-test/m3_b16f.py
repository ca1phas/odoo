from fixlib import *
import re
# or = one block per group
def split(d):
    c=d['filters'][0]['conditions']; assert len(d['filters'])==1 and len(c)==2
    d['filters']=[{'spliceType':1,'conditions':[c[0]]},{'spliceType':2,'conditions':[c[1]]}]
for wid,step in [(open('m3_b16.id').read(),'The order, while its bill can be taken over')]+[(i,'Its open orders') for i in open('m3_b16m.id').read().split(',')]:
    f=Flow(wid,'MRP-B16','mrp2')
    try:
        f.set(step,split); d=f.d(step); print([(b.get('spliceType'),[[y['filedValue'] for y in g] for g in b['conditions']]) for b in d['filters']]); f.publish([step],'draft or confirmed: one block for each')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
