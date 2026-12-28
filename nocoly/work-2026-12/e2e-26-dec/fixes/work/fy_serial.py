"""lines made one per unit, and by Generate Serials / Lots: have they their Date at first sight?"""
import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_todo import *
DRILL='40da6e89-513f-4f18-99d8-7fdae1e09918'
def watch(t,had,n,secs=60):
    t0=time.time(); first={}
    while time.time()-t0<secs and len(first)<n:
        for x in linked(SML,'Transfer',t):
            if x['rowid'] not in had and x['rowid'] not in first: first[x['rowid']]=(round(time.time()-t0,1),val(SML,'Date',x),val(SML,'Lot/Serial Number',x) or '-')
        time.sleep(.4)
    return first
t=add(TR,{'Operation Type':OTIN,'Source Location':VEND,'Destination Location':J['p1'],'Scheduled Date':f'{now():%Y-%m-%d %H:%M:%S}','Source Document':'TEST 28DEC FY serials'}); m=add(MV,{'Transfer':t,'Product':DRILL,'Demand':'3','Unit':UNIT,'Source Location':VEND,'Destination Location':J['p1'],'Operation Type':OTIN}); time.sleep(9)
press(TR,'Mark as To Do',t); a=watch(t,set(),3); print(val(TR,'Reference',one(TR,t)),'one line per unit:',list(a.values()))
time.sleep(8); G='6afbe8f34343031028c4bbf1'; stamp_=f'FY{now():%H%M}'; s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':MV,'appId':APP,'rowId':m,'newOldControl':fields(MV,{'First Serial Number / Lot':f'{stamp_}-001','Number of SN / Quantity per Lot':'3','Keep Current Lines':'0'}),'triggerWorkflow':False}); wfm.start_process(s,MV,G,sources=[m]); b=watch(t,set(a),3,45)
L=linked(SML,'Transfer',t); print('after Generate Serials: new lines',list(b.values()),'| all lines now',[(val(SML,'Lot/Serial Number',x) or '-',val(SML,'Quantity',x),val(SML,'Date',x)[11:]) for x in L])
