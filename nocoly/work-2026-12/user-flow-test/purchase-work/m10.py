from fixlib import *
m=Flow('6b2db3bfbecccd95cf83834c','PURCHASE-B14','purchase'); unlock('6b2db3bfbecccd95cf83834c')
sub=m.d('Each gets its bill')['subProcessId']; print(sub)
f=Flow(sub,'PURCHASE-B14','purchase')
try:
    f.show()
    for i,n in f.nodes.items():
        if n['type']==ACTION and f.det.get(i,{}).get('actionId')=='1':
            d=f.d(i); x=[y for y in d['fields'] if y['fieldId'] in('6ab29feae54d2a34faaa991c','6ab29feae54d2a34faaa991a')]
            print(n['name'],[(y['fieldId'][-4:],y['nodeId'],y['nodeName'],y['fieldValue'],y['fieldValueId']) for y in x])
            if sys.argv[1:]==['go'] and len(x)==2:
                src=[y for y in x if y['fieldId'].endswith('991a')][0]['nodeId']; assert src
                def ch(d):
                    h=[y for y in d['fields'] if y['fieldId']=='6ab29feae54d2a34faaa991c'][0]; assert not h['fieldValue']; h['fieldValue']=f'${src}-6b2b9956bb0a1fd6d9c4641d$'; h['notEmptyActionField']=False
                f.set(i,ch); f.publish([n['name']],'the bill takes the Incoterm Location of the order')
    if sys.argv[1:]!=['go']: unlock(sub)
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
