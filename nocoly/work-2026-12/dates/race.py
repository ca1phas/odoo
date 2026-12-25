"""python3 race.py <rounds>    sets the posted quantity of my two test lines at the same moment (no workflow starts) and looks whether both balances follow"""
import sys; R_=int(sys.argv[1]) if len(sys.argv)>1 else 6; MODE=sys.argv[2] if len(sys.argv)>2 else 'batch'; sys.argv=['x','a','b']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.py').read().split("if __name__")[0])
import concurrent.futures as cf
K=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json')); S_=Sheet('Stock','LOOK','dates'); BC={c['controlName']:c['controlId'] for c in S_.controls if c['type'] not in(22,52)}; LT=Sheet('Lots & Serial Numbers','LOOK','dates'); OH=[c for c in LT.controls if c['controlName'].startswith('On Hand Quantity')][0]['controlId']; POST='6ac5a81f0e590eb436fe627f'
PR='f887b7cc-6832-416c-8e7e-c730aec70a21'; cell=lambda v:[{'controlId':POST,'controlName':'Posted Quantity','type':6,'value':str(v)}]
def both(v): return s.api_call('Worksheet','UpdateWorksheetRows',{'worksheetId':SML,'appId':APP,'rowIds':K['lines'],'cells':cell(v)[0],'projectId':PR,'triggerWorkflow':False})
def one(i,v): return s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':SML,'appId':APP,'rowId':i,'newOldControl':cell(v),'projectId':PR,'triggerWorkflow':False})
def see(): return [float(row(ST,b).get(BC['Incoming Posted Quantity']) or 0) for b in K['bal']],float(row(LT.id,K['lot']).get(OH) or 0),[float(row(SML,i).get(POST) or 0) for i in K['lines']]
bad=0
for r in range(R_):
    v=[3,5][r%2]
    if MODE=='batch': both(v)
    else:
        with cf.ThreadPoolExecutor(2) as ex: list(ex.map(lambda i:one(i,v),K['lines']))
    ok=False
    for t in range(5):
        time.sleep(.8); b,l,p=see()
        if b==[v,v]: ok=True; break
    bad+=not ok; print('round',r+1,MODE,'set',v,'balances',b,'lot',l,'lines',p,'ok' if ok else 'LOST',flush=True)
print('lost',bad,'of',R_)
for i,v in zip(K['lines'],(6,4)): one(i,v); time.sleep(2.5)
print('put back',see())
