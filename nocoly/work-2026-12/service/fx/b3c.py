from fixlib import *
f=Flow('6b291f69e4b29d3f7dd68b97','SVC-B3','service'); ST='6b291f69e4b29d3f7dd68b91'
try:
    n=f.add('The next scheduled end',FORMULA,'The midnight after the End Date',None,action='101')
    cfg={k:copy.deepcopy(v) for k,v in f.d('The next scheduled date').items() if k not in('id','name')}; cfg.update(formulaValue='+1d',fieldNodeId=ST,fieldNodeName='A request is done',fieldNodeType=0,fieldActionId='',fieldAppType=1,fieldControlId='6b291f3d4c38d63d3e7e440e',fieldControlName='End Date'); f.set(n,cfg)
    def ch(d): d['endTime']={**d['endTime'],'fieldNodeId':n,'fieldNodeType':9,'fieldNodeName':'The midnight after the End Date','fieldAppType':11,'fieldActionId':'101','fieldControlId':'date_fx_id','fieldControlName':'Result'}
    f.set('Days from it to the End Date',ch)
    print({k:f.d('Days from it to the End Date').get(k) for k in('startTime','endTime','outUnit')})
    f.publish(['The midnight after the End Date','Days from it to the End Date'],'The End Date counts until its midnight')
except BaseException as e: print('ERR',repr(e)[:700]); f.drop()
