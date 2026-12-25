from rm import *
B={k:[b for b in v if b.get('status') in('1',1) and not b.get('disabled')] for k,v in json.load(open('btnnow.json')).items() if isinstance(v,list)}
biz=[n for n in RM if n not in('Administrator','Operator','Developer','Member')]
def off(s): return {b.get('buttonId') for b in s.get('unableCustomButtons') or []}
S={n:{s['sheetId']:s for s in RM[n]['sheets']} for n in RM}
print('buttons',sum(map(len,B.values())))
print('NOBODY:')
ed=[]
for k,bs in B.items():
    nm=byid[k]['name']
    if nm.startswith(('TEST','ZZ')): continue
    for b in bs:
        who=[n for n in biz if M[n].get(nm,'-')!='-' and b['btnId'] not in off(S[n][k])]
        if not who: print('  ',nm,'>',b['name'],'(sheet reachable by',sum(M[n].get(nm,'-')!='-' for n in biz),')')
print('BY READ-ONLY ROLES (now):')
for n in biz:
    out=[]
    for k,bs in B.items():
        s=S[n].get(k); 
        if not s or M[n][s['sheetName']]=='-' or s['editLevel']>0: continue
        l=[b['name'] for b in bs if b['btnId'] not in off(s)]
        if l: out.append(s['sheetName']+': '+', '.join(l))
    if out: print(' ',n,'|',' ; '.join(out)[:420])
print('MEMBER edit-own, buttons it can press on others records:')
out=[]
for k,bs in B.items():
    s=S['Member'].get(k)
    if s and M['Member'][s['sheetName']]!='-':
        l=[b['name'] for b in bs if b['btnId'] not in off(s)]
        if l: out.append(s['sheetName']+' '+M['Member'][s['sheetName']]+': '+', '.join(l))
print(' ; '.join(out)[:1500])
