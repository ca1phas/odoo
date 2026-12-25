from fixlib import *
from fixlib import _fn,_wf
F=json.load(open('wmslib/g1.json')); wid=F['wid']
f=Flow.__new__(Flow); f.wid=wid; f._read()
n=f.det[f.id('A to-do for the salesperson')]; print([(x['fieldId'][-4:],x.get('fieldValue') or x.get('fieldValueId')) for x in n['fields'] if x.get('fieldValue') or x.get('fieldValueId')])
print(json.dumps(f.det[f.id('The delivered quantities of the order come first')].get('secondFieldValue'))[:300]); print(json.dumps([[ (c['filedValue'],c['conditionId'],c.get('conditionValues')) for c in g] for g in f.det[F['st']]['operateCondition']])[:600], f.det[F['st']]['assignFieldIds'])
if wf_info(wid)['status']!=2:
    r=_wf.publish(s,wid,True); print((r or {}).get('isPublish'))
    i=wf_info(wid); print(i); change_log(kind='new workflow',id=wid,name=i['name'],finding='SALES-G1',lane='wms',what='new workflow: a delivery closed with No Backorder gives the salesperson of the order an activity',before='',after=i['version'])
