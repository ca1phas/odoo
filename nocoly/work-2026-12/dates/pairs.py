import sys,json,collections; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/balances.py').read().split("t=time.time(); lines")[0])
lines,_=every(L); nm=lambda v:json.loads(v)[0]['name'] if v and str(v).startswith('[{') else ''; st=[c for c in L.controls if c['controlName']=='Status'][0]; op={o['key']:o['value'] for o in st['options']}
S_=lambda x:op.get((json.loads(x.get(st['controlId']) or '[""]') or [''])[0],'?')
G=collections.defaultdict(list)
for x in lines:
    if S_(x)=='Cancelled' and 'TEST UAT' in nm(x.get(LC['Product'])) and num(x.get(POST))==0: G[(nm(x.get(LC['Product'])),sid(x.get(LC['Lot/Serial Number'])))].append(x)
print(collections.Counter(S_(x) for x in lines)); n=0
for (p,l),v in sorted(G.items(),key=lambda t:-len(t[1])):
    D={sid(x.get(LC['Destination Stock Balance'])) for x in v}-{''}; A={sid(x.get(LC['Source Stock Balance'])) for x in v}-{''}
    if len(D)>1 or len(A)>1: n+=1; print(p,'| lot',bool(l),nm(v[0].get(LC['Lot/Serial Number'])),'| lines',len(v),'destinations',len(D),'sources',len(A),[(x['rowid'][:8],nm(x.get(LC['Transfer'])),sid(x.get(LC['Destination Stock Balance']))[:6],sid(x.get(LC['Source Stock Balance']))[:6]) for x in v[:3]])
    if n>14: break
