"""live list of all workflows -> fixes/work/fy/live.json; prints what was changed since a time: fy_live.py '<YYYY-MM-DD HH:MM>' [words]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_lib import *
from fixlib import _wf
pl=tries(_wf.get_process_list,s,APP,page_size=0)['data']; json.dump(pl,open(f'{FIX}/work/fy/live.json','w'),ensure_ascii=False)
who={p['ownerAccount']['accountId']:p['ownerAccount']['fullname'] for p in pl}; since=sys.argv[1]; w=sys.argv[2].lower() if len(sys.argv)>2 else ''
L=[p for p in pl if (p.get('lastModifiedDate') or '')>=since]; print(len(pl),'workflows,',len(L),'changed since',since)
for p in sorted(L,key=lambda p:p['lastModifiedDate']):
    if w in (p['name']+' '+str(p.get('_groupName') or p.get('groupName') or p.get('startAppName') or '')).lower(): print('  ',p['lastModifiedDate'][5:16],who.get(p.get('lastModifiedBy'),'?')[:12],'|',p['name'][:86],p['id'])
