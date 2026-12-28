import sys; sys.argv=['x','Invoices','1']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from f17_race import *
from hap_cli.core import workflow as wfm
r=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':D,'appId':APP,'viewId':'','rowId':''}); B={b['name']:b['btnId'] for b in (r if isinstance(r,list) else r.get('data') or []) if isinstance(b,dict)}
MK='6b30d5d260452c88e55b1fc9'; DF='6b153da07b41a95eb720a327'; press=lambda n,row: wfm.start_process(s,D,B[n],sources=[row]); st=lambda i: val(bd['Status'],one(D,i).get(bd['Status']['controlId']))
def until(f,secs=60):
    t=time.time()
    while time.time()-t<secs:
        if f(): return True
        time.sleep(2)
    return False
find=lambda ref: [x['rowid'] for x in rows(D,[{'controlId':bd['Number']['controlId'],'dataType':2,'spliceType':1,'filterType':2,'values':[ref],'value':ref}],5)]
cn=find('RTFWWL/2026/00005')[0]; press('Reset to Draft',cn); say('reset',until(lambda: st(cn)=='Draft')); time.sleep(8); press('Confirm',cn); say('confirmed',until(lambda: st(cn)=='Posted',80)); time.sleep(14)
x=one(D,cn); say(show(D,cn,['Number','Status','Total','Amount Due','Why it was not confirmed']),'entry differs by',x.get(DF),'items',len(rel(D,cn,'Items') or []))
say('its invoice',show(D,json.loads(x[bd['Reversal of']['controlId']])[0]['sid'],['Number','Amount Due']))
inv=find('TFWWL/2026/00027')[0]; had={y['rowid'] for y in rows(D,[],60)}; press('Debit Note',inv); new=[]
def born():
    global new
    new=[y['rowid'] for y in rows(D,[{'controlId':bd['Type']['controlId'],'dataType':11,'spliceType':1,'filterType':2,'values':[json.loads(one(D,inv)[bd['Type']['controlId']])[0]],'value':''},{'controlId':bd['Customer / Vendor']['controlId'],'dataType':29,'spliceType':1,'filterType':24,'values':[json.loads(one(D,inv)[bd['Customer / Vendor']['controlId']])[0]['sid']]}],60) if str(one(D,y['rowid']).get('ctime'))>T0]; return bool(new)
import datetime; T0=(datetime.datetime.utcnow()+datetime.timedelta(hours=8,seconds=-8)).strftime('%Y-%m-%d %H:%M:%S')
until(born,40); time.sleep(12)
for i in new: v=state(i); say('debit note',show(D,i,['Status','Total','Customer Reference']),'lines',v['n'],'mark',repr(one(D,i).get(MK)))
