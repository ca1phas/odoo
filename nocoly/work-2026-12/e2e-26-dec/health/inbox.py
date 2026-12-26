"""The notices that really arrived (read only): reads the inbox of the signed-in user since 23 Dec and keeps one example of each kind in health/inbox.json.   inbox.py [pages of 100]"""
import json,sys,re,collections
from hap_cli.core.session import Session
from hap_cli.core import chat
s=Session.load('nocoly'); R='/tmp/claude-0/s/540252497051/scratchpad/uft'; W={w['id']:w for w in json.load(open(f'{R}/snap/wfindex.json'))}; G=collections.OrderedDict(); n=0; last=''
for p in range(1,int(sys.argv[1] if len(sys.argv)>1 else 25)+1):
    try: L=chat.get_inbox_messages(s,'44',p,100).get('list') or []
    except Exception as e: print('page',p,repr(e)[:120]); break
    if not L: break
    for x in L:
        if (x.get('app') or {}).get('id')!='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9': last=x['createTime']; continue          # the inbox holds the notices of every app: read EMS only
        t=re.sub(r'\s+',' ',str(x.get('message') or '')); m=re.match(r'【(.*?)】(.*)',t); n+=1; last=x['createTime']
        if m: G.setdefault((x.get('processId'),m[1]),[]).append((x['createTime'],m[2]))
json.dump([[k[0],k[1],v[:12]] for k,v in G.items()],open(f'{R}/health/inbox.json','w'),ensure_ascii=False)
print(n,'notices back to',last,';',len(G),'kinds')
