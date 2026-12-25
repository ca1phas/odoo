import sys; sys.path.insert(0,'.')
from fixlib import *
import uuid
P=Sheet('POS Presets','POS-B9','pos'); O=Sheet('POS Orders','POS-B9','pos')
base=lambda c,**k:{**{x:y for x,y in copy.deepcopy(c).items() if x not in('controlId','alias','id')},'attribute':0,**k}
def has(w,n): return any(c['controlName']==n for c in w.controls)
if not has(P,'Work from'):
    ident=P.c('Customer Identification'); days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']; cols=['#C9E6FC','#C3F2F2','#C2F1D2','#FEF6C6','#FFE5C2','#FDCACA','#FACDE6']
    P.add([base(ident,type=10,controlName='Days of Week',alias='dayofweek',default='',required=False,options=[{'key':str(uuid.uuid4()),'value':d,'index':i+1,'isDeleted':False,'color':cols[i],'score':0,'hide':False} for i,d in enumerate(days)],advancedSetting={'sorttype':'zh','checktype':'0','showtype':'0'},desc='The days on which orders are ready at a set time. Leave empty for every day.',hint='',row=5,col=0,size=4),
     base(P.c('Preset Label'),type=46,controlName='Work from',alias='hour_from',unit='1',default='',required=False,advancedSetting={'sorttype':'zh','showtype':'3'},desc='The first time a customer can choose. Leave empty to start at midnight.',hint='',row=5,col=1,size=4),
     base(P.c('Preset Label'),type=46,controlName='Work to',alias='hour_to',unit='1',default='',required=False,advancedSetting={'sorttype':'zh','showtype':'3'},desc='The last time a customer can choose. Leave empty to go on until midnight.',hint='',row=5,col=2,size=4)],'opening days and hours of a preset with orders by time')
P.change({'Days of Week':{'row':5,'col':0,'size':4},'Work from':{'row':5,'col':1,'size':4},'Work to':{'row':5,'col':2,'size':4},'Linked POS Terminals':{'row':6},
  'Manage Orders by Time':{'desc':'The till asks for the time at which an order must be ready.'},
  'Slots per Interval':{'desc':'How many orders can be ready at the same time.'},'Interval (Minutes)':{'desc':'The minutes between one time and the next.'}},'place of the new fields and descriptions')
if not has(O,'Preset Time'):
    O.add([base(O.c('Order Date'),controlName='Preset Time',alias='preset_time',fieldPermission='101',required=False,default='',desc='When the order must be ready, chosen at the till.',hint='',row=7,col=1,size=4,advancedSetting={k:v for k,v in O.c('Order Date')['advancedSetting'].items() if not k.startswith('def')})],'time of an order')
O.change({'POS Preset':{'row':7,'col':0,'size':4},'Preset Time':{'row':7,'col':1,'size':4},'Invoice Status':{'row':7,'col':2,'size':4}},'place of the new field')
for w,l in((P,['Days of Week','Work from','Work to']),(O,['Preset Time'])):
    for n in l: c=w.c(n); print(n,c['controlId'],c['type'],c['unit'],c['row'],c['col'],c['size'],c['fieldPermission'],c['advancedSetting'],[(o['key'],o['value']) for o in c.get('options') or []])
print([v['name'] for v in O.views()])
