import sys; sys.path.insert(0,'.')
from fixlib import *
F=open('purchase-work/b15.id').read().strip()
f=Flow('6b2a82d1f628c04aa39e07de','PURCHASE-B15','purchase')
try:
    code=f.d('Work out the date')
    src=f.code('Work out the date')
    def ch(d):
        c=d['code']
        a="// Out: change '1' when anything is to be written; arrival, key. A date someone typed stays."
        assert a in c
        c=c.replace(a,"// own: the delivery time of the line itself.\n"+a+" line: the day this line's own goods are expected: the date someone typed on the order, else the\n//     Order Deadline and the line's own delivery time.")
        c=c.rstrip()+"\noutput.line = typed ? out(has) : out(start + Math.max(0, Math.round(Number(txt(input.own)) || 0)) * 86400000);\n"
        d['code']=c
        i=copy.deepcopy([x for x in d['inputDatas'] if x['name']=='days'][0]); i['name']='own'; i['value']='$6b2a82d1f628c04aa39e07df-6b2a822e60452c88e555a70d$'
        d['inputDatas'].append(i)
    f.set('Work out the date',ch)
    print(f.results('Work out the date',{'deadline':'2026-12-16 09:00','now':'2026-12-25 13:00','days':'3','goods':'3','own':'10','expected':'2026-12-19 09:00','key':'2026-12-19 09:00'}))
    f._read()
    n=f.add('Work out the date',ACTION,"The line's own day",None,action='2',ws=ws_id('Purchase Order Lines'))
    d=f.d(n); print({k:d.get(k) for k in ('selectNodeId','fields','appId','actionId')})
    def st(d):
        d['selectNodeId']='6b2a82d1f628c04aa39e07df'
        d['fields']=[{'fieldId':F,'type':16,'enumDefault':0,'nodeAppType':0,'nodeId':'','nodeAppId':'','fieldValueId':'','fieldValue':'$6b2a82d6ffa867db915eac98-line$','alias':'date_planned','isClear':False,'sureNodeId':''}]
    f.set(n,st)
    f.show(); f.diff()
except BaseException as e:
    print('ERR',repr(e)[:600]); f.drop(); raise SystemExit(1)
if 'go' in sys.argv: f.publish(['Work out the date',"The line's own day"],"every order line keeps the day its own goods are expected")
else: f.drop()
