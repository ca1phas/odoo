from lib import *
import glob
wid='6ab10ee694093ab76bcccf21'; b=sorted(glob.glob(f'{FIX}/backup/{wid}.*.json'))[-1]; bk=json.load(open(b))
lock(wid,'CRM-B8','crm'); f=Flow.__new__(Flow); f.wid=wid; f.finding='CRM-B8'; f.lane='crm'; f.info=bk['info']; f.before=bk['details']; f.added=set(); f.replaced=set(); f.backup=b; f._read()
try: f.publish(['Trigger by date','The words of the reminder','Reminder'],'the reminder follows the meeting: it comes the minutes set under Reminder before the start and names time, customer and place; other activities as before')
except BaseException as e: print('ERR',e)
print(wf_info(wid))
