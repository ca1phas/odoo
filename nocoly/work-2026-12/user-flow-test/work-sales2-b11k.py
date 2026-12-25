from fixlib import *
F='PRJ-B11'; S='6b2e3561bb0a1fd6d9c6ec30'
w=Flow('6ab2d6a0a2c872a5c1408ae6',F,'sales2')
try:
    src=w.id('Get the orders as they were'); mk=w.id('A mark for these orders')
    def ch(d):
        a="output = {press: new Date().toISOString() + ' ' + Math.random().toString(36).slice(2, 10)};"; assert d['code'].count(a)==1
        d['code']=d['code'].replace(a,"output = {press: new Date().toISOString() + ' ' + Math.random().toString(36).slice(2, 10), period: list(input.period).length ? 'yes' : ''};      // period: hours of a Timesheets Period are billed (the orders forget it when they are done)")
        d['inputDatas'].append({'name':'period','value':f'${src}-{S}$'})
    w.set(mk,ch); w.results(mk,{'mode':'press','period':'["2026-12-01"]'}); w._read()
    def c2(d):
        for x in d['inputDatas']:
            if x['name']=='period': x['value']=f'${mk}-period$'
    for n in ('What to tell the presser','What to tell past a hundred'): w.set(n,c2)
    w.publish(['What to tell','A mark for these orders'],'the message names the Timesheets Period when one was chosen')
except BaseException:
    import traceback; traceback.print_exc(); w.drop()
o=Sheet('Orders',F,'sales2'); print(o.c('One Invoice For')['size']); o.change({'One Invoice For':{'size':12}},'the two dates stand side by side in the window of Create Invoice')
