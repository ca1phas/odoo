from fixlib import *
f=Flow('6b152b6c406cffbe8acf6637','FIN-B4',lane='finance'); st='Work out the journal items'; NM='Its cash rounding method'
try:
    assert f.code(st)==open('tmp_fin/book_b6.js',encoding='utf-8').read(),'code changed'
    src=f.d('Its payment terms')
    def cfg(d):
        d['fields']=copy.deepcopy(src['fields']); d['fields'][0]['fieldId']='6b2b7a4ebb0a1fd6d9c3e74a'
        for k in ('appId','appType','selectNodeId','actionId','executeType','relation'): d[k]=src[k]
    n=f.add('Its currency',ACTION,NM,cfg,action='20',ws=src['appId'])
    new=open('tmp_fin/book_b4.js',encoding='utf-8').read()
    def ch(d):
        d['code']=new; d['inputDatas']+=[{'name':'rstep','value':f'${n}-6b2ad996bb0a1fd6d9c233b8$','type':None,'nodeId':''},{'name':'rhow','value':f'${n}-6b2ad996bb0a1fd6d9c233b9$','type':None,'nodeId':''}]
    f.set(st,ch); assert f.code(st)==new
    x=f.d(NM); print({k:x[k] for k in('appId','selectNodeId','actionId','executeType','relation')},x['fields'][0]['fieldId']); print(f.d(st)['inputDatas'][-2:]); f.diff()
    f.publish([st,NM],'Each instalment of a cash-rounded document is rounded by its Cash Rounding Method; the last one takes the rest')
except BaseException as e: print('ERR',repr(e)[:500]); f.drop()
