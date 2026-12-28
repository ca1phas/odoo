"""E2E-FIN-B1: a new journal starts with the company. E2E-FIN-B2: the list of payment methods says money in or out.   python3 fixes/work/crmr_journal.py company | method | show"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
CO='6ad980d7021d1ae0606cc6d8'; a=sys.argv[1]
if a=='company':
    w=Sheet('Journals','E2E-FIN-B1','crmr'); c=w.c('6b2a82ad4c38d63d3e7f4188'); assert not c['advancedSetting'].get('dynamicsrc') and not c['advancedSetting'].get('defaulttype'),c['advancedSetting']
    q={'id':'','worksheetId':w.id,'controlId':c['controlId'],'controlType':29,'sourceId':CO,'sourceType':2,'items':[{'controlId':'6ad980d7021d1ae0606cc6d9','dataType':2,'spliceType':1,'filterType':8,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}],
       'configs':[],'moreType':0,'recordsNotFound':0,'moreSort':[{'controlId':'ctime','dataType':16,'isAsc':True}],'queryCount':1,'resultType':0,'eventType':0}
    r=s.api_call('Worksheet','SaveQuery',q); i=(r.get('data',r) or {})['id']; print('lookup',i)
    w.change({c['controlId']:{'advancedSetting':{'dynamicsrc':json.dumps({'id':i,'sourceId':CO},separators=(',',':')),'defaulttype':'2'}}},'A new journal starts with the company, the first one, as the workflow fills it in after saving')
    l=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':w.id}); print('read back',[(x['id'],x['queryCount'],[(m['controlId'],m['isAsc']) for m in x['moreSort']]) for x in l['queries'] if x['controlId']==c['controlId']])
w=Sheet('Payment Method Lines','E2E-FIN-B2','crmr'); c=w.c('6ac473756f62fbbb4fe70085'); m=Sheet(c['dataSource']); t=[x for x in m.controls if x['controlName']=='Payment Type'][0]
if a=='method': w.change({c['controlId']:{'showControls':[t['controlId']]}},'The list of payment methods shows under each name whether it is for money in or out')
c=w.c('6ac473756f62fbbb4fe70085'); print(c['controlName'],'showtype',c['advancedSetting'].get('showtype'),'shows',c.get('showControls'),'| Payment Type',t['controlId'],t['type'],[o['value'] for o in t['options']],'| of',m.name)
