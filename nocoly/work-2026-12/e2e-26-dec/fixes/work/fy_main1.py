"""E2E-FIN-B12, second half: the payments workflow starts only for a payment that has something to number, book or match.   fy_main1.py try | publish"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
W='6ac47926a7d6780599905412'; START_='When a payment is made or changed'; STATUS='6ab64ffcbd43f55762c4e53f'; NUM='6ab64ffcbd43f55762c4e540'; JE='6b15fb1b6833155b66a41ca2'
DRAFT={'key':'19675c8c-e219-45bc-8222-52c1f9c3ce5e','value':'Draft'}; CANC={'key':'ffdee290-bd46-41d0-bf8a-9a98909e9026','value':'Canceled'}
f=Flow(W,'E2E-FIN-B12','financey')
try:
    old=f.d(START_)['operateCondition']; assert len(old)==1 and len(old[0])==1 and old[0][0]['filedId']==STATUS and old[0][0]['conditionId']=='2' and old[0][0]['conditionValues'][0]['value']['value']=='Reconciled','the start is not the one that was read'
    rec=old[0][0]
    def st(cid,v): x=copy.deepcopy(rec); x['conditionId']=cid; x['conditionValues'][0]['value']=dict(x['conditionValues'][0]['value'],**v); return x
    def other(fid,label,ft,cid,values=(),**k):
        x={a:b for a,b in copy.deepcopy(rec).items() if a!='advancedSetting'}; x.update(filedId=fid,filedValue=label,filedTypeId=ft,conditionId=cid,conditionValues=[dict(copy.deepcopy(rec['conditionValues'][0]),value=v) for v in values],**k); return x
    new=[[copy.deepcopy(rec),st('2',DRAFT),st('2',CANC)],
         [copy.deepcopy(rec),other(JE,'Journal Entry',29,'31',sourceType=2,enumDefault=1)],
         [st('1',CANC),other(NUM,'Number',2,'7'),other(NUM,'Number',2,'2',['Draft'])]]
    f.set(START_,{'operateCondition':new}); got=f.d(START_)['operateCondition']
    for g in got: say('  or:',' and '.join(f"{c['filedValue']} {({'1':'is','2':'is not','7':'is filled','31':'is filled'})[c['conditionId']]} {(c['conditionValues'][0]['value'].get('value') if c.get('conditionValues') and isinstance(c['conditionValues'][0].get('value'),dict) else (c['conditionValues'][0]['value'] if c.get('conditionValues') else ''))}" for c in g))
    a=f.d(START_); b=f.before[f.id(START_)]; assert a.get('assignFieldIds')==b.get('assignFieldIds') and a.get('triggerId')==b.get('triggerId'),'more than the condition changed'
    say('differs:',sorted(f.diff(quiet=True)))
    if sys.argv[1]=='publish': f.publish([START_],'Starts no more for a payment that was never confirmed and has no journal entry (nothing to number, book or match): its run was still at work when Confirm came, and HAP starts no second run then')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
