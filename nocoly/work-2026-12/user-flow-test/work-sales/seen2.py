import sys; sys.path.insert(0,'.')
from fixlib import *
wid=open('work-sales/seenwf.id').read().strip(); SEEN=open('work-sales/seen.id').read().strip(); OL=ws_id('Order Lines')
st='6b2e1249fde3866cd8c60cef'; code='6b2e1269fde3866cd8c6926e'; y='6b2e126bfde3866cd8c692be'
src=json.load(open('work-sales/write421.json'))
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-B2','sales',set(),set(); f._read(); lock(wid,'SALES-B2','sales')
try:
    f.set(st,{'name':'The discount of a line is changed'})
    n=f.add(y,SEARCH,'Note the discount',None,action='421',ws=OL)
    c=copy.deepcopy(src['filters']); x=c[0]['conditions'][0][0]; x['nodeId']=n; x['nodeName']='Note the discount'; x['conditionValues'][0].update(nodeId=st,nodeName='The discount of a line is changed')
    t=copy.deepcopy([z for z in src['fields'] if z['fieldId']==SEEN][0]); t['fieldValue']='$'+code+'-discount$'
    f.set(n,{'filters':c,'fields':[t],'executeType':2,'relation':src['relation'],'sorts':[]})
    f._read(); f.show()
    d=f.d(n); print([(z['fieldId'],z['fieldValue']) for z in d['fields']],d['executeType'],d['isAdd'],json.dumps(d['filters'])[:900])
    print(json.dumps(f.d(st))[:1200]); print(json.dumps(f.d(y).get('conditions'))[:700]); print(json.dumps(f.d('6b2e1268fde3866cd8c69256')['filters'])[:700]); print([(i['name'],i['value']) for i in f.d(code)['inputDatas']])
    ok,t=f.check(); print(ok,t[-500:])
except BaseException as e: print('ERR',repr(e)[:600])
