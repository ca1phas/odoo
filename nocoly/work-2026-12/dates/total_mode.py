"""python3 total_mode.py count|lines|shelves   what the lot's On Hand Quantity adds up"""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
OH='6b2d190e3c113f177063c2a2'; m=sys.argv[1]; old=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lot_onhand_before.json'))
def f(c):
    if m=='count': c.update(dataSource='$6ac3276091143e1169ecc228$',sourceControlId='6b2a772e4c38d63d3e7f3cfb'); c['advancedSetting'].update(filters='')
    if m=='lines': c.update(dataSource='$6ac327555e337edf2bf1bfab$',sourceControlId='6b2ea0273c113f1770646cb7'); c['advancedSetting'].update(filters='')
    if m=='shelves': c.update(dataSource=old['dataSource'],sourceControlId=old['sourceControlId']); c['advancedSetting'].update(filters=old['advancedSetting']['filters'])
for k in range(5):
    try: LT=Sheet('Lots & Serial Numbers','WMSD-B5','wms'); LT.change({OH:f},'trial: '+m); break
    except Stop as e: print(str(e)[:160]); time.sleep(3)
