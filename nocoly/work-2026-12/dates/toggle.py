"""python3 toggle.py <rounds>    takes the tick Stock Commit of my test transfer off and on again (no workflow starts) and looks whether both shelves follow"""
import sys; R_=int(sys.argv[1]) if len(sys.argv)>1 else 3; sys.argv=['x','a','b']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.py').read().split("if __name__")[0])
K=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json')); S_=Sheet('Stock','LOOK','dates'); BC={c['controlName']:c['controlId'] for c in S_.controls if c['type'] not in(22,52)}; LT=Sheet('Lots & Serial Numbers','LOOK','dates'); OH=[c for c in LT.controls if c['controlName'].startswith('On Hand Quantity')][0]['controlId']
T=Sheet('Transfers','LOOK','dates'); SC=[c for c in L.controls if c['controlId']=='6ac5a7fa91143e1169ecfa8e'][0]['sourceControlId']; c=[c for c in T.controls if c['controlId']==SC][0]; Q=[float(row(SML,i).get('6ac5a7fa91143e1169ecfa91')) for i in K['lines']]; bad=0; print(c['controlName'],c['type'],'now',row(TR,K['t']).get(SC))
def tick(v): s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':TR,'appId':APP,'rowId':K['t'],'newOldControl':[{'controlId':SC,'controlName':c['controlName'],'type':c['type'],'value':str(v)}],'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','triggerWorkflow':False})
def see(): return [float(row(ST,b).get(BC['Incoming Posted Quantity']) or 0) for b in K['bal']],float(row(LT.id,K['lot']).get(OH) or 0)
for r in range(R_):
    for v in (0,1):
        tick(v); want=[q*v for q in Q]; ok=False
        for t in range(6):
            time.sleep(.6); b,l=see()
            if b==want: ok=True; break
        bad+=not ok; print('round',r+1,'tick',v,'shelves',b,'should be',want,'lot',l,'ok' if ok else 'LOST',flush=True)
print('lost',bad,'of',2*R_)
