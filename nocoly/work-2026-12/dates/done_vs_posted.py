import sys,json,collections; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/balances.py').read().split("t=time.time(); lines")[0])
lines,n=every(L); st=[c for c in L.controls if c['controlName']=='Status'][0]; op={o['key']:o['value'] for o in st['options']}; BQ='6ac5a7fa91143e1169ecfa91'; S_=lambda x:op.get((json.loads(x.get(st['controlId']) or '[""]') or [''])[0],'(empty)')
C=collections.Counter(); odd=[]
for x in lines:
    p,b,s_=num(x.get(POST)),num(x.get(BQ)),S_(x); C[(s_,'posted' if p else 'not posted','base=posted' if abs(p-b)<1e-6 else 'base differs')]+=1
    if (s_=='Done')!=(p!=0) and not(s_=='Done' and b==0): odd.append((x['rowid'],s_,p,b,x['ctime'],sid(x.get('6ac327555e337edf2bf1bfaa'))[:8]))
for k,v in C.most_common(): print(v,k)
print('Status key Done:',[k for k,v in op.items() if v=='Done'],st['controlId'],'type',st['type']); print(len(odd),'odd lines; with a lot',sum(1 for o in odd if o[5])); [print('  ',o) for o in odd[:12]]
