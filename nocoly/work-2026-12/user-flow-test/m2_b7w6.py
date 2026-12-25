from m2_b7w3 import *
TY=B['Quantity Produced']; Q0='6b29ff16bb0a1fd6d9c15f23'
f=Flow('6b2b3e2cbecccd95cf0647df',*L,quiet=0)
try:
    y=f.id('The by-products of that bill')
    def cq(d):
        for i in d['inputDatas']:
            if i['name']=='bqtys': i['value']=f'${y}-{Q0}$'
        d['inputDatas']=d['inputDatas']+[{'name':'btyped','value':f'${y}-{TY}$'}]
        a="table('bids', ['bproducts', 'bqtys', 'bshares'])"; b="    if (!(num(b.bqtys) > 0)) return;\n"; assert d['code'].count(a)==1 and d['code'].count(b)==1
        d['code']=d['code'].replace(a,"table('bids', ['bproducts', 'bqtys', 'bshares', 'btyped'])").replace(b,b+"    if (str(b.btyped) !== '' && !(num(b.btyped) > 0)) return;   // typed on the order: none came out\n")
    f.set('What it cost',cq); f.publish(['What it cost'],'a by-product takes no share of the cost when none came out; asked of the fields themselves')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
