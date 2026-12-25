import sys
from fixlib import *
f=Flow('6ab22767a2c872a5c139db77','CRM-B10','crm')
try:
    def ch(d):
        x=[x for x in d['fields'] if x['fieldId']=='is_all_day'][0]
        x.update(nodeId='',fieldValueId='',nodeAppId='',nodeAppType=0,sureNodeId='',nodeName='',fieldValueName='',sourceType=None,fieldValue=sys.argv[1])
    f.set('Create Calendar Event',ch); f.diff(); f.publish(['Create Calendar Event'],'All Day is handed over as text, so that the calendar takes it')
except BaseException as e: print('ERR',e); f.drop()
