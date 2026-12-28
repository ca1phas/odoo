"""read-only: what every button of the sixteen pages' worksheets writes by itself when pressed"""
import sys,re; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_lib import *
import collections
line=next(l for l in open('/home/user/odoo/nocoly/deck/src/gen/map.js',encoding='utf-8') if l.startswith('export const NAMES')); ids=sorted(set(json.loads(line[line.index('{'):line.rindex('}')+1]).values()))
snap={f[:-5] for f in os.listdir('snap/ws')}; ids=[i for i in ids if i in snap]; print(len(ids),'worksheets')
def one_ws(w):
    r=tries(s.api_call,'Worksheet','GetWorksheetBtns',{'worksheetId':w,'appId':APP,'viewId':'','rowId':''}); return w,[b for b in (r if isinstance(r,list) else r.get('data') or []) if isinstance(b,dict)]
with cf.ThreadPoolExecutor(6) as ex: R=dict(ex.map(one_ws,ids))
json.dump(R,open(f'{FIX}/work/fy/btns.json','w'),ensure_ascii=False)
cnt=collections.Counter(); wr=collections.Counter()
for w,l in R.items():
    t=json.load(open(f'snap/ws/{w}.json'))['info']; by={c['controlId']:c for c in t['template']['controls']}
    for b in l:
        k=(b.get('clickType'),b.get('writeObject'),b.get('writeType'),bool(b.get('writeControls'))); cnt[k]+=1
        for c in b.get('writeControls') or []:
            f=by.get(c['controlId']) or {}; wr[(b.get('clickType'),f.get('controlName') if (f.get('fieldPermission') or '111')[0]=='0' else '(shown field)')]+=1
print('click, object, type, writes:',dict(cnt)); print(wr.most_common(25))
