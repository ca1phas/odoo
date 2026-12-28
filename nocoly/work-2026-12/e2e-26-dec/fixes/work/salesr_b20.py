"""E2E-NEW-B20: a product made without the form is ticked Purchase too, as the form does now.   [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
PU='6aa8ea161204328eb1af1015'; f=Flow('6b2be887e4b29d3f7dbce76d','E2E-NEW-B20','salesr'); names=['Ticked: Sales, Track Inventory']
def ch(d):
    m=next(x for x in d['fields'] if x['fieldId']=='6aa8ea161204328eb1af1014' and str(x.get('fieldValue'))=='1'); q={**copy.deepcopy(m),'fieldId':PU,'alias':'purchase_ok','desc':''}; d['fields']=[x for x in d['fields'] if x['fieldId']!=PU]+[q]
for n in names: f.set(n,ch); print([(x['fieldId'][-4:],x.get('fieldValue')) for x in f.d(n)['fields'] if x.get('fieldValue') not in (None,'')])
A='A service is ticked Purchase too'; PRD=ws_id('Products'); st='6b2be887e4b29d3f7dbce76e'; TY='6aa8ea161204328eb1af1017'
u=f.add('6b2be8a1e4b29d3f7dbcecbd',SEARCH,A,action='421',ws=PRD)
f.set(u,{'appId':PRD,'appType':1,'actionId':'421','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(u,A,7,'421','rowid','Record ID',2,'1',[ref(st,f.nodes[st]['name'],0,'','rowid','Record ID')]),cond(u,A,7,'421',TY,'Product Type',11,'1',[{'value':{'key':'e13e412c-f190-4786-9905-1288ea9b4a5e','value':'Service'}}])]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'fields':[{'fieldId':PU,'type':36,'enumDefault':0,'fieldValue':'1'}]})
names.append(A); ok,tx=f.check(); print('valid',ok,tx[:200] if not ok else '')
if 'pub' in sys.argv: f.publish(names,'Goods made without the form (an import that starts workflows) are ticked Purchase too, as the form does')
else: f.drop()
