import sys,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import page as P
a=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True})
a=a.get('data',a) if isinstance(a,dict) else a
p=P.get_page(s,'6aba250de320fa9d4cd87cbd'); B={b['value'] for c in p['components'] if c['type']==4 for b in c['button']['buttonList']}
def walk(secs,path=()):
    for x in secs or []:
        q=path+(x.get('name') or '',)
        for w in x.get('workSheetInfo') or []:
            if w['workSheetId']=='6aba250de320fa9d4cd87cbd': print('PAGE',q,x['appSectionId'])
            if any('onfiguration' in y or 'etting' in y for y in q) and w.get('type')==0 and w['workSheetId'] not in B: print('not on page:',q,w['workSheetName'],w.get('status'))
        walk(x.get('childSections'),q)
walk(a.get('sections'))
print(list(a)[:10] if not a.get('sections') else len(a['sections']))
