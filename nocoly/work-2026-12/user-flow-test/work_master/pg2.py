import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *; from hap_cli.core import page as PG
D=json.load(open(UAT+'/work_master/live/all.json')); m={x['id']:x['name'] for x in json.load(open(UAT+'/snap/menu.json'))}
for n in('Configuration Dashboard','Sales Performance Dashboard'):
    pid=[p['pageId'] for p in D['Member']['pages'] if p['name']==n][0]; p=PG.get_page(s,pid); comps=p['components']
    if isinstance(comps,str): comps=json.loads(comps)
    print('##',n,pid,p.get('version')); tabs={}
    for c in comps:
        if c['type']==4:
            for b in c['button']['buttonList']: tabs.setdefault(c.get('title') or c['name'],[]).append(m.get(b['value'],b['name']))
        else: print('  other',c['type'],str(c.get('name') or c.get('title') or c.get('value'))[:80],str(c.get('worksheetId') or '')[:30])
    for t,l in tabs.items(): print('  ',t,l)
    if n[0]=='C':
        allw=[w for l in tabs.values() for w in l]
        for r in D:
            sh={x['sheetName']:x for x in D[r]['sheets']}; can=[w for w in allw if w in sh and any(v['canRead'] for v in sh[w]['views'])]; ed=[w for w in can if sh[w]['editLevel']==100]
            print('   role',r,'opens',len(can),'changes',len(ed),'of',len(allw))
