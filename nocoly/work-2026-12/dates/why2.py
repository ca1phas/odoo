import sys; sys.argv=['x','none']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.py').read().split("tot=0")[0])
ID={n:k for k,n in W.items()}; T,M,P=ID['Transfers'],ID['Stock Moves'],ID['Product Variants']; tr,mv,pr=every(T),every(M),every(P)
wm=[k[1] for k in F if k[0]==M and F[k]['controlName']=='Weight'][0]; back='6ac327555e337edf2bf1bf5c'; wt='6b2529d04c38d63d3e7c8ffa'; prod='6ac327555e337edf2bf1bf62'; print('move weight',F[(M,wm)]['type'],F[(M,wm)].get('dataSource'),[ (F[(M,x)]['controlName'],F[(M,x)]['type'],F.get((P,F[(M,x)].get('sourceControlId')),{}).get('controlName')) for x in IDS.findall(F[(M,wm)].get('dataSource') or '') if (M,x) in F])
K=collections.defaultdict(list)
for x in mv.values():
    for k in sids(x.get(back)): K[k].append(x)
nm=lambda v:json.loads(v)[0]['name'] if v and str(v).startswith('[{') else ''
C=collections.Counter(); byp=collections.defaultdict(lambda:[0,0])
for i,x in tr.items():
    l=K.get(i,[]); v=sum(num(y.get(wm)) for y in l); h=num(x.get(wt)); bad=abs(v-h)>.011
    for y in l:
        if num(y.get(wm)): byp[nm(y.get(prod))][bad]+=1
    if bad: C[(len(l),'has 0' if h==0 else 'has other')]+=1
print(C); print('product: transfers right / wrong'); [print('  ',p,v) for p,v in sorted(byp.items(),key=lambda t:-t[1][1])[:16]]
st=[k for k in F if k[0]==T and k[1]=='6ac313b75e337edf2bf1ba0a'][0]; op={o['key']:o['value'] for o in F[st]['options']}; print('state of the wrong ones',collections.Counter(op.get((key(x.get(st[1])) or [''])[0]) for i,x in tr.items() if abs(sum(num(y.get(wm)) for y in K.get(i,[]))-num(x.get(wt)))>.011))
print('----'); T_=Sheet('Transfers','LOOK','dates')
for n in ('Weight','Volume'):
    c=[c for c in T_.controls if c['controlName']==n and c['type']==37][0]; print(n,c['controlId'],'filters',(c.get('advancedSetting') or {}).get('filters'))
ms=[k for k in F if k[0]==M and F[k]['controlName']=='Status'][0]; mo={o['key']:o['value'] for o in F[ms]['options']}; ref=[k[1] for k in F if k[0]==T and F[k]['controlName']=='Reference'][0]
for i,x in tr.items():
    l=K.get(i,[]); v=sum(num(y.get(wm)) for y in l); h=num(x.get(wt)); s_=op.get((key(x.get(st[1])) or [''])[0])
    if abs(v-h)>.011 and s_!='Cancelled': print(x.get(ref),s_,'has',h,'moves say',v,'|',[(nm(y.get(prod))[:22],num(y.get(wm)),mo.get((key(y.get(ms[1])) or [''])[0])) for y in l][:4],x['ctime'][5:16],x['utime'][5:16])
