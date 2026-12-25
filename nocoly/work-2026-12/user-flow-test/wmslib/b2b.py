exec(open('wmslib/b2.py').read().split("f=Flow(")[0])
import glob
j=json.load(open('wmslib/b2.json')); f=Flow.__new__(Flow); f.wid='6ac5a9a7a7d67805999c1b2e'; f.finding,f.lane='WMSC-B2','wms'; f.replaced=set(); f.added=set(j['added'])
b=sorted(glob.glob('fixes/backup/6ac5a9a7a7d67805999c1b2e.*.json'))[-1]; z=json.load(open(b)); f.info=z['info']; f.before=z['details']; f.backup=b; f._read(); f.order=list(z['details'])
try:
    child=f.d(j['n'])['subProcessId']; g=Flow.__new__(Flow); g.wid=child; g._read(); g.show(); st=g.rows[0]['id']; print(short:={k:v for k,v in g.det[st].items() if v})
    if len(g.rows)==1:
        g.added=set(); u=g.add(st,ACTION,'The line: what was scanned, picked',action='2',ws=SML)
        q=[x for x in f.d('Clear Validation')['fields']][0]
        def fld(i,t,v): return {'fieldId':i,'type':t,'enumDefault':0,'fieldValue':v,'nodeId':'','nodeAppType':0,'fieldValueId':'','isClear':False}
        g.set(u,lambda d:d.update(appId=SML,appType=1,actionId='2',selectNodeId=st,executeType=0,fields=[fld(QT,6,f'${st}-{SC}$'),fld(PK,36,'1')]))
    g.show(); print(json.dumps([{k:x.get(k) for k in('fieldId','fieldValue')} for x in g.det[g.rows[-1]['id']]['fields']]))
    # the second search: is there a scanned line that was not taken over yet
    if 'c' not in j:
        t1=f.d('Barcode rules - a scanned line')['conditions'][0]
        c=f.add(j['a'],SEARCH,'Scanned - a line that was scanned',action='406',ws=SML); k=copy.deepcopy(t1)
        for x in k: x.update(nodeId=c)
        k.append({'nodeId':c,'nodeName':'','nodeType':7,'appType':1,'actionId':'406','filedId':PK,'filedValue':'Picked','filedTypeId':36,'enumDefault':0,'sourceType':0,'conditionId':'30','conditionValues':[]})
        f.set(c,lambda d:d.update(appId=SML,appType=1,actionId='406',executeType=2,conditions=[k],filters=[]))
        def has(n): return {'nodeId':n,'nodeName':'','nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','filedTypeId':2,'enumDefault':0,'sourceType':0,'conditionId':'7','conditionValues':[]}
        y=[[has(j['a']),has(c)]]
        f.set(j['ps'][0],lambda d:d.update(name='Scanned in part',operateCondition=y,conditions=y)); j['c']=c; j['added']=sorted(f.added); json.dump(j,open('wmslib/b2.json','w'))
    from wmslib.pf import short as sh
    for n in (j['a'],j['c'],j['ps'][0],j['m']): print(f.nodes[n]['name'],sh(f.det[n])[1])
    print('CHILD',child)
except BaseException as e:
    import traceback; traceback.print_exc(); print('STOPPED')
