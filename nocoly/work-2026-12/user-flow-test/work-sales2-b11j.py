from fixlib import *
F='PRJ-B11'; O='6ab09897e43d174ab3752d7b'; S='6b2e3561bb0a1fd6d9c6ec30'; E_='6b2e3561bb0a1fd6d9c6ec31'; od='6aed2d6fba9d7081028915be'
f=Flow('6aed2d6aba9d708102891429',F,'sales2')
try:
    def orr(d):
        assert len(d['filters'])==2
        for b in d['filters']: b['spliceType']=2
    for n in ('How many lines are there to invoice?','The lines to invoice','Its lines to invoice'): f.set(n,orr)
    f.remove('Forget the period',replaced=True)
    c=f.add('Is there anything to invoice?',ACTION,'Forget the period',action='2',ws=O)
    f.set(c,{'appId':O,'appType':1,'actionId':'2','selectNodeId':od,'fields':[{'fieldId':S,'type':15,'isClear':True},{'fieldId':E_,'type':15,'isClear':True}]})
    print([(r['name'],r['depth']) for r in f.rows][-3:]); 
    f.publish(['How many lines are there','The lines to invoice','Its lines to invoice','Forget the period','Make the invoice',"heading"],'the lines of the period and the others both come along; the period is forgotten at the end')
except BaseException:
    import traceback; traceback.print_exc(); f.drop()
