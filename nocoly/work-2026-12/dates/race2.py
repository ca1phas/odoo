"""python3 race2.py batch|two <rounds>    changes the base quantity of my two posted test lines at once (no workflow) and looks whether both shelves follow"""
import sys; MODE=sys.argv[1]; R_=int(sys.argv[2]); sys.argv=['x','1']; src=open('/tmp/claude-0/s/904649822862/scratchpad/dates/toggle.py').read(); exec(src.split("for r in range(R_)")[0].replace("R_=int(sys.argv[1]) if len(sys.argv)>1 else 3;",""))
import concurrent.futures as cf
BQ='6ac5a7fa91143e1169ecfa91'; PR='f887b7cc-6832-416c-8e7e-c730aec70a21'; cell=lambda v:{'controlId':BQ,'controlName':'Stock Base Quantity','type':6,'value':str(v)}
def both(v): return s.api_call('Worksheet','UpdateWorksheetRows',{'worksheetId':SML,'appId':APP,'rowIds':K['lines'],'cells':cell(v),'projectId':PR,'triggerWorkflow':False,'viewId':SML})
def one(i,v): return s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':SML,'appId':APP,'rowId':i,'newOldControl':[cell(v)],'projectId':PR,'triggerWorkflow':False})
bad=0
for r in range(R_):
    v=[3,5][r%2]
    if MODE=='batch': z=both(v)
    else:
        with cf.ThreadPoolExecutor(2) as ex: z=list(ex.map(lambda i:one(i,v),K['lines']))
    ok=False
    for t in range(7):
        time.sleep(.7); b,l=see()
        if b==[v,v]: ok=True; break
    p=[row(SML,i).get(BQ) for i in K['lines']]; bad+=not ok; print('round',r+1,MODE,'set',v,'lines',p,'shelves',b,'lot',l,'ok' if ok else 'LOST',str(z)[:120] if r==0 and not ok else '',flush=True)
for i,v in zip(K['lines'],(6,4)): one(i,v); time.sleep(1.2)
time.sleep(1); print('lost',bad,'of',R_,'| put back',see())
