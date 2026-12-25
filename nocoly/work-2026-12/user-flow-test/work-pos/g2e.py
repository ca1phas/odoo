from fixlib import *
J=Sheet('Journals'); M=Sheet('POS Payment Methods','POS-B2','pos'); t=J.c('6aa8f6c81204328eb1af1678'); k={o['value']:o['key'] for o in t['options']}; cnt=J.c('Active POS Methods (Service)')
old=json.loads(M.c('Journal')['advancedSetting']['filters']); print([(J.c(x['controlId'])['controlName'],x['values']) for x in old],k, 'hint',M.c('Journal').get('hint'),'desc',M.c('Journal').get('desc'))
cash=k['Cash']; bank=[v for v in old[0]['values'] if v!=cash]; assert cash in old[0]['values'] and len(bank)==1
act=old[1]
def ty(v): x=copy.deepcopy(old[0]); x['values']=[v]; return x
n={"controlId":cnt['controlId'],"dataType":6,"spliceType":1,"filterType":2,"dateRange":0,"dateRangeType":0,"value":"0","values":["0"],"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":0}
g=lambda l:{"controlId":"","dataType":1,"spliceType":2,"filterType":0,"dateRange":0,"dateRangeType":0,"value":"","values":[],"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":True,"groupFilters":l,"emptyRule":0}
new=[g([copy.deepcopy(act),ty(bank[0])]),g([copy.deepcopy(act),ty(cash),n])]
M.change({'Journal':{'desc':'The cash or bank journal this method is booked in. Every cash method needs a cash journal of its own, so a cash journal that another method uses is not offered.','advancedSetting':{'filters':json.dumps(new,ensure_ascii=False)}}},'a cash journal used by another active method is not offered')
