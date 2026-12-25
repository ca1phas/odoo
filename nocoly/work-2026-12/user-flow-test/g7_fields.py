from fixlib import *
import uuid
w=Sheet('Leads','CRM-G7','crm'); L=w.id
if not any(c['controlName']=='Merged Into' for c in w.controls):
    try: w.add([{'controlName':'Merged Into','type':29,'enumDefault':1,'dataSource':L,'alias':'x_crm__merged_into_id','size':6,'desc':'The opportunity that has taken over everything this one had.','fieldPermission':'101','advancedSetting':{'showtype':'3'},'showControls':[]}],'the opportunity this one was merged into')
    except Stop as e: say('STOP',e)
w.load()
key=next((o['key'] for o in w.c('Status')['options'] if o['value']=='Merged'),None)
if not key:
    key=str(uuid.uuid4())
    def ch(c): c['options'].append({'key':key,'value':'Merged','index':4,'isDeleted':False,'color':'#BDBDBD','score':0.0,'hide':False})
    w.change({'Status':ch},'Status Merged: put away because another opportunity took it over')
print('key',key,[(o['key'],o['value']) for o in w.c('Status')['options']])
for c in w.controls:
    if c['type']==29 and c.get('dataSource')==L: print(c['controlId'],c['controlName'],c.get('alias'),c['row'],c['col'],c['enumDefault'],c.get('fieldPermission'),(c.get('sectionId') or '')[-4:],c.get('sourceControlId'),c['advancedSetting'])
