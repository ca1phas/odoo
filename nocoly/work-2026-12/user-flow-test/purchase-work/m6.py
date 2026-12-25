from fixlib import *
what=sys.argv[1]
if what=='b14':
    f=Flow('6b1fb7dfa7d279fdd1b116cd','PURCHASE-B14','purchase')
    try:
        x=[x for x in f.d('Make the draft bill')['fields'] if x['fieldId'] in('6ab29feae54d2a34faaa991c','6ab29feae54d2a34faaa991a')]; print([(y['fieldId'],y['nodeId'],y['fieldValueId'],y['fieldValue']) for y in x])
        def ch(d):
            hit=[y for y in d['fields'] if y['fieldId']=='6ab29feae54d2a34faaa991c']; assert len(hit)==1
            hit[0].update(fieldValue='$6b1fb7dfa7d279fdd1b116c9-6b2b9956bb0a1fd6d9c4641d$')
        f.set('Make the draft bill',ch); f.diff(); f.publish(['Make the draft bill'],'the bill takes the Incoterm Location of the order')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
if what=='g1':
    w=Sheet('Invoices','WMSD-G1','purchase')
    def ch(c):
        L=c['showControls']; assert '6b2b2240bb0a1fd6d9c25609' not in L
        L.insert(L.index('6aad1419bd43f55762c758ab')+1,'6b2b2240bb0a1fd6d9c25609')
    w.change({'Lines':ch},'the column Landed Costs in the lines of a document')
