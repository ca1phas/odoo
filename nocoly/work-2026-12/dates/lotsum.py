import sys; sys.argv=['x','none']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.py').read().split("tot=0")[0])
ID={n:k for k,n in W.items()}; L_,LO,LC_,ST_=ID['Stock Move Lines'],ID['Lots & Serial Numbers'],ID['Locations'],ID['Stock']; ln,lots,locs,bal=every(L_),every(LO),every(LC_),every(ST_)
cat=[k for k in F if k[0]==LC_ and F[k]['type']==11 and 'ategory' in F[k]['controlName'] or k[0]==LC_ and F[k]['controlName'] in('Location Type','Type','Usage')]; print([(F[k]['controlName'],k[1],[(o['key'][:8],o['value']) for o in F[k].get('options') or []]) for k in cat])
print('look-ups on the lines through From/To:',[(F[k]['controlName'],k[1],F.get((LC_,F[k].get('sourceControlId')),{}).get('controlName'),F[k].get('strDefault')) for k in F if k[0]==L_ and F[k]['type']==30 and (F[k].get('dataSource') or '').strip('$') in('6ac327555e337edf2bf1bfa8','6ac327555e337edf2bf1bfa6')])
print('Locations fields:',[(F[k]['controlName'],k[1],F[k]['type']) for k in F if k[0]==LC_ and F[k]['type'] in(6,31,36,53,30,11)])
OWN=('0dd190ef-13b5-416f-8ef0-cb9345fcdb6c','c9ff054a-02b0-428f-8409-0c7c7cbc0cb5'); CAT='6ac322a50e590eb436fe2d70'; own={i:any(q in OWN for q in key(x.get(CAT))) for i,x in locs.items()}
S1={i:num(x.get('6b2d190e3c113f177063c2a2')) for i,x in lots.items()}; S2=collections.Counter(); n=collections.Counter()
for x in ln.values():
    l=sids(x.get('6ac327555e337edf2bf1bfaa')); 
    if not l: continue
    a,b=sids(x.get('6ac327555e337edf2bf1bfa8')),sids(x.get('6ac327555e337edf2bf1bfa6')); p=num(x.get('6ac5a81f0e590eb436fe627f'))
    S2[l[0]]+=p*(bool(b and own.get(b[0]))-bool(a and own.get(a[0]))); n[l[0]]+=1
bad=[(i,S1[i],round(S2[i],4),n[i]) for i in lots if abs(S1[i]-S2[i])>.005]; print(len(lots),'lots;',len(bad),'would differ; most lines on one lot',n.most_common(3)); t=[k for k in F if k[0]==LO and F[k].get('attribute')==1][0][1]
for i,a,b,k in bad[:25]: print('  ',lots[i].get(t),'now',a,'from lines',b,'lines',k,lots[i]['ctime'][5:16],[(y.get([q[1] for q in F if q[0]==ST_ and F[q]['controlName']=='Location Path'][0]),y.get('6ac323b70e590eb436fe2e28')) for y in bal.values() if i in sids(y.get('6ac3276091143e1169ecc227'))][:5])
