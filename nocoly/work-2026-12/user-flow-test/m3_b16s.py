from fixlib import *
f=Flow('6b2b28c6ffa867db91e366e1','MRP-B16','mrp2'); n='The order, while it is a draft'
try:
    def ch(d):
        c=d['filters'][0]['conditions']; assert len(c)==1 and len(c[0])==2 and len(d['filters'])==1
        x=c[0][1]; v=x['conditionValues'][0]; w=copy.deepcopy(v); w['value']={'key':'49a2402f-930c-4ab4-a601-ac0ef8e7f391','value':'Confirmed'}; x['conditionId']='1'; x['conditionValues']=[v,w]
    f.set(n,ch); f.set('The order notes what its components are for',lambda d:d['fields'].append({'fieldId':'6b2e442bee32e0febcf5368d','type':36,'fieldValue':'0'}))
    x=f.d(n)['filters'][0]['conditions'][0][1]; print(x['conditionId'],[v['value']['value'] for v in x['conditionValues']])
    f.publish([n,'The order notes what its components are for'],'a confirmed order whose bill has changed can take its components again; the mark Outdated BoM goes off')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
