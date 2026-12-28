"""E2E-WMS-B6: a source location chosen by hand on a scrap stays when the lot is chosen.   python3 fixes/work/financer_wms_b6.py field | set | back"""
import sys, uuid; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
SRC='6ac3276791143e1169ecc241'; FN='6b2bc73d60452c88e5580a26'; PATHF='6ac322a50e590eb436fe2d77'; NAME='Place by Hand (Service)'; w=Sheet('Scrap','E2E-WMS-B6','financer')
if 'field' in sys.argv:
    if any(c['controlName']==NAME for c in w.controls): raise SystemExit('it is there')
    w.add([dict(controlName=NAME,type=2,fieldPermission='011',alias='x_place_by_hand',size=12,enumDefault=2,advancedSetting={'sorttype':'en'},hint='Filled on the form only: the source location that a person chose. It stays when the lot is chosen.')],'Hidden: the source location that a person chose on the form')
if 'set' in sys.argv:
    me=w.c(NAME)['controlId']; old=json.loads(w.c(FN)['dataSource']); assert me not in old['expression']; new={**old,'expression':f"IF(NOT(ISBLANK(${me}$)),${me}$,{old['expression']})"}
    val=json.dumps([{'rcid':SRC,'cid':PATHF,'staticValue':'','isAsync':False,'type':0}])
    ev=json.dumps([{'eventId':str(uuid.uuid4()),'eventType':'1','eventActions':[{'eventName':'Chosen by hand','filters':[{'valueType':'1','dataSource':None,'spliceType':'1','filterItems':[{'controlId':None,'dataType':1,'spliceType':2,'filterType':0,'dateRange':0,'dateRangeType':0,'value':None,'values':None,'minValue':None,'maxValue':None,'isAsc':False,'dynamicSource':None,'advancedSetting':None,'isGroup':True,'groupFilters':[{'controlId':SRC,'dataType':29,'spliceType':1,'filterType':8,'dateRange':0,'dateRangeType':3,'value':None,'values':[],'minValue':None,'maxValue':None,'isAsc':False,'dynamicSource':[],'advancedSetting':None,'isGroup':False,'groupFilters':None,'emptyRule':None}],'emptyRule':None}],'advancedSetting':None}],'actions':[{'actionType':'5','dataSource':None,'message':None,'actionItems':[{'controlId':me,'childControlIds':None,'type':'','value':val,'isAll':False}],'advancedSetting':None,'isAll':False}]}]}])
    w.change({FN:{'dataSource':json.dumps(new,ensure_ascii=False)},SRC:{'advancedSetting':{'custom_event':ev}}},'A source location that a person chose is proposed again instead of the usual place, so choosing the lot leaves it')
if 'back' in sys.argv:
    me=w.c(NAME)['controlId']; old=json.loads(w.c(FN)['dataSource']); e=old['expression']; pre=f"IF(NOT(ISBLANK(${me}$)),${me}$,"; assert e.startswith(pre); w.change({FN:{'dataSource':json.dumps({**old,'expression':e[len(pre):-1]},ensure_ascii=False)},SRC:{'advancedSetting':{'custom_event':''}}},'taken back')
