import json,sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp')
from cfg import fl,names,opts,R
import re
def rd(t): return re.sub(r'\b[0-9a-f]{24}\b',lambda m:names.get(m.group(),m.group()),str(t))
sysf={'rowid','ownerid','caid','ctime','utime','uaid','wfname','wfcuaids','wfcaid','wfctime','wfrtime','wfcotime','wfdtime','wfftime','wfstatus','autoid'}
for ws in sys.argv[1:]:
    d=json.load(open(f'{R}/snap/ws/{ws}.json')); info=d['info']
    print('=====',info['name'],ws)
    for c in sorted(info['template']['controls'],key=lambda c:(c.get('row',0),c.get('col',0))):
        if c['controlId'] in sysf or c.get('attribute')==-1: continue
        a=c.get('advancedSetting') or {}
        ex={k:rd(v)[:260] for k,v in a.items() if k in('defsource','filters','min','max','defaultfunc','defaulttype','suffix','prefix','allowlink','searchrange') and v not in('','[]')}
        print(f"{c.get('row')}.{c.get('col')} {c['controlName']} t{c['type']} perm{c.get('fieldPermission')} {'REQ' if c.get('required') else ''} dot{c.get('dot')} hint={c.get('hint') or c.get('desc') or ''} {('src='+rd(c.get('dataSource'))) if c.get('dataSource') else ''} {ex or ''}")
