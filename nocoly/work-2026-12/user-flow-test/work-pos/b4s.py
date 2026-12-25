import sys; sys.path.insert(0,'.')
from fixlib import *
v=Sheet('POS Configs','POS-B4','pos'); D,A=v.c('Default Pricelist')['controlId'],v.c('Available Pricelists')['controlId']
base=dict(dataType=29,spliceType=1,dateRange=0,dateRangeType=0,value='',values=[],isAsc=False,isGroup=False,groupFilters=None,emptyRule=0)
fl=[{**base,'controlId':D,'filterType':8,'dynamicSource':[]},
    {**base,'controlId':A,'filterType':25,'dynamicSource':[{"rcid":"","cid":D,"staticValue":"","isAsync":False,"type":0}]}]
rule={'name':'The default pricelist is one of the shop\'s pricelists','type':1,'checkType':0,'hintType':0,'filters':fl,
 'ruleItems':[{'type':6,'isAll':False,'message':'Choose a default pricelist that is also in Available Pricelists.','controls':[{'isCustom':False,'controlId':D,'childControlIds':[],'permission':[],'type':'','value':''}]}]}
i=v.save_rule(rule,'A shop cannot be saved with a default price list that is not among its available ones')
print([ (r['type'],r.get('checkType'),json.dumps(r['filters'])[:900]) for r in v.rules() if r['ruleId']==i])
