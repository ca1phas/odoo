from fixlib import *
F='PRJ-B21'; L='sales2'; KEY='7d1c9e52-4b3a-5f86-a1d7-2e60c8b94f13'
SI='6b2e29ac4c38d63d3e83f35b'; PC='6b2e29ac4c38d63d3e83f35d'; QT='6b2e29b03c113f1770644199'
def it(cid,dt,ft,vals=(),splice=1): return {'controlId':cid,'dataType':dt,'spliceType':splice,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':(vals[0] if vals and dt in(6,8) else ''),'values':list(vals),'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
def grp(items): return [{'controlId':'','dataType':1,'spliceType':2,'filterType':0,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':True,'groupFilters':items,'emptyRule':0}]
def ctl(*ids): return [{'isCustom':False,'controlId':i,'childControlIds':[],'permission':[],'type':'','value':''} for i in ids]
O=Sheet('Order Lines',F,L); r=O.rule('6b2b2b93ee32e0febcf0dc55') if False else next(x for x in O.rules() if x['ruleId']=='6b2b2b93ee32e0febcf0dc55')
g=r['filters'][0]['groupFilters'][0]
if KEY not in g['values']: g['values'].append(KEY); g['filterType']=2; O.save_rule(r,'Quantity Delivered is read-only too when milestones make it')
m=Sheet('Milestones',F,L); have={x['name'] for x in m.rules()}
if 'The share is asked when an order line is chosen' not in have:
    m.save_rule({'name':'The share is asked when an order line is chosen','type':0,'filters':grp([it(SI,29,8)]),'ruleItems':[{'type':1,'message':'','controls':ctl(PC,QT)}]},'share and quantity only with an order line')
if 'The share is from 0 to 100 %' not in have:
    m.save_rule({'name':'The share is from 0 to 100 %','type':1,'checkType':0,'hintType':0,'filters':grp([it(PC,6,15,['0']),it(PC,6,13,['100'],2)]) if False else grp([it(PC,6,15,['0'],2),it(PC,6,13,['100'],2)]),'ruleItems':[{'type':6,'message':'Quantity (%) must be from 0 to 100.','controls':ctl(PC)}]},'a share outside 0-100 is refused')
P=Sheet('Products',F,L); IP=P.c('Invoicing Policy')['controlId']; TS=P.c('Track Service')['controlId']; PT=P.c('Product Type')['controlId']
if 'Milestones are invoiced by what is delivered' not in {x['name'] for x in P.rules()}:
    P.save_rule({'name':'Milestones are invoiced by what is delivered','type':1,'checkType':0,'hintType':0,'filters':grp([it(TS,11,2,[KEY]),it(PT,P.c('Product Type')['type'],2,['e13e412c-f190-4786-9905-1288ea9b4a5e']),it(IP,11,6,['fb61acf1-a534-448f-a443-c5470478de1a'])]),'ruleItems':[{'type':6,'message':'A service tracked by Project Milestones is invoiced by what is delivered: choose Delivered quantities.','controls':ctl(IP)}]},'milestones need Delivered quantities')
for w,n in((m,'share'),(P,'Milestones are')):
    for x in w.rules():
        if n in x['name']: print(json.dumps(x)[:900])
v=m.view('Milestones'); cur=v.get('showControls') or []; print(cur)
i=cur.index('6b29200d60452c88e554abfe')+1; v['showControls']=cur[:i]+[SI,PC]+cur[i:] if SI not in cur else cur; m.save_view(v,['showControls'],'order line and share in the list')
p=Sheet('Projects',F,L); sc=p.c('Milestones')['showControls']
if SI not in sc: p.change({'Milestones':{'showControls':sc+[SI,PC]}},'order line and share in the project\'s table of milestones')
print(m.view('Milestones')['showControls'])
