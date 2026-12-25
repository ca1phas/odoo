import json,re,base64,collections
from uses import F,date
def src(d):
    c=d.get('code') or ''
    try: x=base64.b64decode(c,validate=True).decode('utf-8'); return x if re.search(r'[a-z(=]',x) else c
    except Exception: return c
L=[]
for w,o in F.items():
    for n in o.get('nodes') or []:
        if n['type']!=14: continue
        ins=n['d'].get('inputDatas') or []; hit=[]
        for i in ins:
            ds=[(a,b) for a,b in re.findall(r'\$([0-9a-f]{24})-([0-9a-f]{24})\$',str(i.get('value') or '')) if b in date]
            if ds: hit.append((i['name'],date[ds[0][1]][0],date[ds[0][1]][1]+' › '+date[ds[0][1]][2],str(i.get('value')).strip()==f'${ds[0][0]}-{ds[0][1]}$'))
        if hit: L.append(dict(w=w,flow=o['name'],on=o.get('on'),node=n['id'],name=n['name'],lang=n['d'].get('actionId'),code=src(n['d']),ins=[(i['name'],i.get('value')) for i in ins],hit=hit))
if __name__=='__main__':
    print('code steps that get a date:',len(L),'in',len({x['w'] for x in L}),'workflows; switched on:',sum(bool(x['on']) for x in L),'language',collections.Counter(x['lang'] for x in L)); print('only D',sum(all(h[1]=='D' for h in x['hit']) for x in L),'only T',sum(all(h[1]=='T' for h in x['hit']) for x in L)); print('date inside a longer text:',[(x['flow'],x['name'],h[0]) for x in L for h in x['hit'] if not h[3]][:10])
    c=collections.Counter()
    for x in L:
        for n,k,_,_ in x['hit']:
            uses=re.findall(r'(?:input\.'+re.escape(n)+r'\b|input\[[\'"]'+re.escape(n)+r'[\'"]\]|\b'+re.escape(n)+r'\b)([^;\n]{0,24})',x['code']); 
            for u in uses[:3]: c[(k,re.sub(r'\s+',' ',u)[:16])]+=1
    for k,v in c.most_common(45): print(v,k)
    json.dump(L,open('codes.json','w'),ensure_ascii=False)
