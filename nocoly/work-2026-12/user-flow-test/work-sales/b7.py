import sys; sys.path.insert(0,'.')
from fixlib import *
OL=ws_id('Order Lines'); go='go' in sys.argv
def swap(f,name,start):
    old=f.id(name); d=f.d(old); assert d['selectNodeId']==start,(name,d['selectNodeId'])
    n=f.add(old,SEARCH,name,action='421',ws=OL)
    flt=[{'spliceType':1,'conditions':[[{'nodeId':n,'nodeName':name,'nodeType':7,'appType':1,'actionId':'421','filedId':'rowid','filedValue':'Record ID','sourceType':0,'filedTypeId':2,'enumDefault':0,'conditionId':'1','value':None,
      'conditionValues':[{'nodeId':start,'nodeName':f.nodes[start]['name'],'nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0,'value':None,'type':None}]}]]}]
    f.set(n,{'appId':OL,'actionId':'421','executeType':2,'filters':flt,'fields':d['fields']})
    k=_keys_(d['fields'],f.d(n)['fields']); print('  FIELD DIFF',name,len(d['fields']),len(f.d(n)['fields']),k[:10],'exec',f.d(n).get('executeType'),'cond',len(f.d(n)['filters'][0]['conditions'][0]))
    f.remove(old,replaced=True); return n
import fixlib
_keys_=lambda a,b: fixlib._keys(fixlib._canon(a),fixlib._canon(b))
for w,st,names,what in (('6afabc62714186313dc4ab73','6afabc62714186313dc4ab75',['Write the figures','Clear the figures'],'ends quietly when the line is deleted while it works'),
                        ('6abd2862acc2cad9b0e71c1e','6abd2862acc2cad9b0e71c1f',['Write the taxes','Write the price and discount'],'ends quietly when the line is deleted while it works')):
    f=Flow(w,'SALES-B7','sales')
    try:
        for x in names: swap(f,x,st)
        f.show() if not go else None; print(f.check()[0])
        if go: f.publish(names,what)
        else: f.drop()
    except Exception as e: print('ERR',repr(e)[:700]); f.drop(); raise
