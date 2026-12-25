import sys,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import page as P
PID='6aba250de320fa9d4cd87cbd'
p=P.get_page(s,PID)
T=next(c for c in p['components'] if c['type']==9)
print('v',p['version'],[t['name'] for t in T['componentConfig']['tabs']])
import glob
M=json.load(open(glob.glob(UAT+'/work_master/wmsz_live/811bb*.json')[0]))
sh={x['sheetId']:(x['sheetName'],{v['viewId']:v['viewName'] for v in x['views']}) for x in M['sheets']}
out=[]
for c in p['components']:
    if c['type']!=4: continue
    for b in c['button']['buttonList']:
        t=b.get('value'); v=b.get('viewId'); w=sh.get(t)
        out.append((c.get('title') or c.get('tabId') or c.get('sectionId'),b['name'],w and w[0],w and w[1].get(v),b.get('action')))
print(len(out)); 
for o in out:
    if o[1]!=o[2] or not o[3]: print('CHECK',o)
print(json.dumps(p['components'][1])[:900])
