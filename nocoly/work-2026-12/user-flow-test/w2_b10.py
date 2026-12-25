from fixlib import *
w=Sheet('Batch Transfers','WMSB-B10','wms2')
try: w.change({'Transfers to Add':{'advancedSetting':{'showtype':'1'}},'Select Wave Operations':{'advancedSetting':{'showtype':'1'}}},'the chosen transfers and operations are shown as cards, because the table under the form was left out when a batch that exists was saved'); 
except BaseException as e: print('ERR',repr(e)[:500])
for n in('Transfers to Add','Select Wave Operations'):
    c=w.c(n); print(n,c['advancedSetting'].get('showtype'),c['row'],c['size'],c['sectionId'],len(c['advancedSetting'].get('filters') or ''))
