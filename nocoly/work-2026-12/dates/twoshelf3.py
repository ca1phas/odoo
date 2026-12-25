import sys; N=int(sys.argv[1]) if len(sys.argv)>1 else 26; sys.argv=['x','a','b']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.py').read().split("if __name__")[0])
import concurrent.futures as cf
K=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json')); S_=Sheet('Stock','LOOK','dates'); BC={c['controlName']:c['controlId'] for c in S_.controls if c['type'] not in(22,52)}; LT=Sheet('Lots & Serial Numbers','LOOK','dates'); OH=[c for c in LT.controls if c['controlName'].startswith('On Hand Quantity')][0]['controlId']; POST='6ac5a81f0e590eb436fe627f'
bal=[sid(row(SML,i).get(LC['Destination Stock Balance'])) for i in K['lines']]; lot=sid(row(SML,K['lines'][0]).get(LC['Lot/Serial Number'])); before=[row(ST,b).get(BC['Incoming Posted Quantity']) for b in bal]; lot0=row(LT.id,lot).get(OH); print('before',before,'lot',lot0)
OPT={o['key']:o['value'] for c in Sheet('Transfers','LOOK','dates').controls if c['controlId']=='6ac313b75e337edf2bf1ba0a' for o in c['options']}; print('status',OPT.get(status(K['t'])))
if OPT.get(status(K['t']))!='Done': press('6ac5a9a7896787ba36308321',K['t'])
t=time.time(); last=None
with cf.ThreadPoolExecutor(5) as ex:
    while time.time()-t<N:
        p=ex.map(lambda f:f(),[lambda:[row(SML,i).get(POST) for i in K['lines']],lambda:row(ST,bal[0]).get(BC['Incoming Posted Quantity']),lambda:row(ST,bal[1]).get(BC['Incoming Posted Quantity']),lambda:row(LT.id,lot).get(OH),lambda:status(K['t'])]); v=list(p)
        if v!=last: print(round(time.time()-t,1),'s posted',v[0],'| shelf A in',v[1],'| shelf B in',v[2],'| lot',v[3],'|',OPT.get(v[4])); last=v
        time.sleep(.3)
print('expected A',float(before[0] or 0)+6,'B',float(before[1] or 0)+4,'lot',float(lot0 or 0)+10,'| result','RIGHT' if (float(v[1] or 0),float(v[2] or 0))==(float(before[0] or 0)+6,float(before[1] or 0)+4) else 'WRONG'); json.dump({**K,'bal':bal,'lot':lot},open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.json','w'))
