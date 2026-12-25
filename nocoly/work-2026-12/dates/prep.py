import json,re
from uses import F,ctl,date
L=json.load(open('codes.json')); types={}
for w,o in F.items():
    for n in o.get('nodes') or []: types[(w,n['id'])]=n['type']
out=[]
for x in L:
    ins=[]
    for name,val in x['ins']:
        v=str(val or ''); m=re.fullmatch(r'\s*\$([0-9a-f]{24})-([0-9a-f]{24})\$\s*',v); k='const'; arr=0; opts=[]
        if m:
            arr=1 if types.get((x['w'],m[1]))==13 else 0
            if m[2] in date: k=date[m[2]][0]
            elif m[2] in ctl:
                c=ctl[m[2]][1]; t=c['type']; t=c.get('sourceControlType') if t==30 else t
                k={6:'num',8:'num',31:'num',37:'num',36:'bool',9:'opt',10:'opt',11:'opt',29:'rel',26:'user',2:'text',41:'text',33:'text',32:'text',53:'text',34:'rel'}.get(t,'text'); opts=[[o['key'],o['value']] for o in (c.get('options') or [])][:12]
            else: k='any'
        elif '$' in v: k='any'
        ins.append(dict(n=name,k=k,arr=arr,opts=opts,v=v if k=='const' else ''))
    out.append(dict(w=x['w'],flow=x['flow'],name=x['name'],code=x['code'],ins=ins))
json.dump(out,open('fuzz.json','w'),ensure_ascii=False); print(len(out))
