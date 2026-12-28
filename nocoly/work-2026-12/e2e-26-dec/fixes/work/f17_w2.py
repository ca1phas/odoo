import json,time
R='/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/2.3/'; t=time.time()
def rows(k): return [json.loads(l) for l in open(R+k+'.jsonl')]
while time.time()-t<150:
    S=[r for r in rows('sales') if r['flow']=='E2E-SALES-12']
    if any(int(r["no"])>=9 for r in S): break
    time.sleep(4)
print([(r['no'],r['run'],r['result'],r['at'][11:16]) for r in S][-6:])
for r in S:
    if int(r['no']) in (9,10): print(r['no'],r['run'],r['result'],str(r.get('seen'))[-230:].replace('\n',' '))
F=[r for r in rows('finance') if r['flow']=='E2E-FIN-17']; print('FIN-17',[(r['no'],r['run'],r['result']) for r in F])
