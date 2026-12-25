from fixlib import *
j=json.load(open('wmslib/b2.json')); f=Flow('6ac5a9a7a7d67805999c1b2e','WMSC-B2','wms')
PK='6ac3239c0e590eb436fe2de8'
try:
    t0=f.d('Barcode rules - line not fully scanned')['conditions'][0]; t1=[x for x in f.d('Barcode rules - a scanned line')['conditions'][0] if 'Scanned' in x['filedValue']]
    def own(n,act,nt):
        cs=copy.deepcopy(t0+t1)
        for c in cs: c.update(nodeId=n,actionId=act,nodeType=nt)
        return cs
    f.set(j['a'],lambda d:d.update(name='Scanned - a line scanned in part',conditions=[own(j['a'],'406',7)]))
    def path(d):
        y=copy.deepcopy(d.get('operateCondition') or d['conditions']); y=[[c for c in y[0] if c['nodeId']==j['a']]]; assert len(y[0])==1; d.update(operateCondition=y,conditions=y)
    f.set(j['ps'][0],path)
    f.set(j['b'],lambda d:None) if False else None
    f.set(j['m'],lambda d:d.update(name='Scanned - the lines scanned in part',filters=[{'spliceType':1,'conditions':[own(j['m'],'400',13)]}]))
    f.remove(j['c'],replaced=True)
    from wmslib.pf import short as sh
    for n in (j['a'],j['ps'][0],j['m'],j['n']): print(f.nodes[n]['name'],sh(f.det[n]))
    f.publish(['Scanned'],'A line scanned in part takes the scanned quantity, also when the station has ticked it as picked')
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop()
