import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=Sheet('Manufacturing Orders','MRP-B18','mrp')
def ch(c):
    fl=json.loads(c['advancedSetting']['filters'])
    if fl[0].get('isGroup'): fl=fl[0]['groupFilters'][:3]
    assert len(fl)==3
    base=dict(dataType=29,dateRange=0,dateRangeType=0,value='',values=[],minValue=None,maxValue=None,isAsc=False,dynamicSource=[],advancedSetting=None,isGroup=False,groupFilters=None,emptyRule=0)
    V='6b200b777b41a95eb722be1d'
    a={**base,'controlId':V,'spliceType':1,'filterType':7}
    b={**base,'controlId':V,'spliceType':1,'filterType':24,'dynamicSource':[{'rcid':'','cid':'6b200bba6833155b66a63a3a','staticValue':'','isAsync':False,'type':0}],'emptyRule':1}
    grp=lambda l:dict(controlId='',dataType=1,spliceType=2,filterType=0,dateRange=0,dateRangeType=0,value='',values=[],minValue=None,maxValue=None,isAsc=False,dynamicSource=[],advancedSetting=None,isGroup=True,groupFilters=l,emptyRule=0)
    c['advancedSetting']['filters']=json.dumps([grp(fl+[a]),grp(fl+[b])],ensure_ascii=False)
w.change({'Bill of Material':ch},'the picker offers only bills for every variant and the ones of the variant on the order')
