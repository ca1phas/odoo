from fixlib import *
ids=json.load(open('tmp_fin/b7_ids.json')); SRC={'6aab410b7d58b0f44930f5e5':(ids['Income'][1],'Income account to use (Service)'),'6aab410b7d58b0f44930f5e7':(ids['Expense'][1],'Expense account to use (Service)')}
DO=sys.argv[1:]==['publish']
for wid in ('6aab44254f2a99acac0f026f','6aab447416473257ad590b41'):
    f=Flow(wid,'MASTER-B7',lane='finance'); done=[]
    try:
        for i,n in list(f.nodes.items()):
            d=f.det[i]; txt=json.dumps(d)
            if not any(k in txt for k in SRC): continue
            def ch(d):
                for grp in d.get('conditions') or []:
                    for c in (grp if isinstance(grp,list) else []):
                        if c.get('filedId') in SRC and c.get('nodeName')=="Get the product's category":
                            assert c['conditionId'] in ('7','8'),c['conditionId']; new,nm=SRC[c['filedId']]; c.update(filedId=new,filedValue=nm,filedTypeId=2,enumDefault=0,sourceType=0,advancedSetting={})
                for x in d.get('fields') or []:
                    if x.get('fieldValueId') in SRC and x.get('nodeName')=="Get the product's category":
                        new,nm=SRC[x['fieldValueId']]; x.update(fieldValueId=new,fieldValueName=nm,sourceType=2)
            t=copy.deepcopy(d); ch(t)
            print(n['name'], 'changes' if json.dumps(t)!=txt else 'only mentioned')
            if DO and json.dumps(t)!=txt: f.set(i,ch); done.append(n['name'])
        if DO:
            f.publish(done,'A product whose category has no account takes the account of the nearest category above that has one')
        else: unlock(wid)
    except BaseException as e:
        print('ERR',repr(e)[:400]); f.drop()
