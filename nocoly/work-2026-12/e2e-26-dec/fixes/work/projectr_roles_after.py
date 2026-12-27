import sys,json; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from projectr_rl import *
B=json.load(open(f'{FIX}/work/projectr_roles_before.json')); rs=R_.get_roles(s,APP)
with cf.ThreadPoolExecutor(5) as ex: M=dict(zip([r['name'] for r in rs],ex.map(lambda r:model(r['roleId']),rs)))
json.dump(M,open(f'{FIX}/work/projectr_roles_after.json','w'),ensure_ascii=False)
say(len(B),'roles before,',len(M),'after; other names:',sorted(set(B)^set(M)))
for n in M:
    d=diff(B[n],M[n]) if n in B else {}
    if d: say(n,len(d),'cells differ:',sorted({str(k[:2]) for k in d}))
w=json.dumps({r['name']:sorted(u.get('accountId','') for u in r.get('users') or []) for r in rs}); say('members now',sum(len(r.get('users') or []) for r in rs))
