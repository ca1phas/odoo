# PRJ-B19 (a): dry run. Which projects have no marker, and does anything listen to the field?
from lc import *
OWN='6b2dfc484c38d63d3e83ccfe'; PR=ws_id('Projects'); NM='6b201ca7050e3b2a11d0d7aa'
F=full('Projects'); T=[r for r in F if not r.get(OWN)]
print(len(F),'projects,',len(T),'without the marker')
# 1. every workflow that starts on Projects, read live now
L=[w for w in flows() if w.get('appId')==PR or w.get('_groupId')==PR]; bad=[]
def one(w):
    n=[r for r in nodes(w['id']) if r['type']==0][0]; d=fn.get_node_detail(s,w['id'],n['id'],0); return w,d.get('data',d)
with cf.ThreadPoolExecutor(6) as ex:
    for w,d in ex.map(one,L):
        t=str(d.get('triggerId') or ''); a=d.get('assignFieldIds') or []; ev=w['startAppType']==1 and not w.get('child')
        hears = ev and (t in ('2','4') and (not a or OWN in a))
        print('  ',w['id'],'on ' if w['enabled'] else 'OFF',{'1':'added','2':'added or changed','4':'changed','3':'deleted'}.get(t,'button/sub-process'),'| watches',len(a),'fields' if a else ('ANY FIELD' if t in ('2','4') else '-'),'| HEARS IT' if hears else '',w['name'][:80])
        if hears: bad.append(w['id'])
print('workflows that would start on a write to the marker:',bad or 'none')
# 2. look-ups, roll-ups, rules or buttons that use the marker anywhere in the app
json.dump(dict(at=stamp(),ids=[r['rowid'] for r in T],before={r['rowid']:{'marker':r.get(OWN) or '','copy':r.get('6b2dfc484c38d63d3e83ccff'),'utime':r.get('utime'),'name':r[NM]} for r in T}),open(f'{FIX}/backup/{PR}.marker.{now():%d%H%M%S}.json','w'),ensure_ascii=False)
json.dump([r['rowid'] for r in T],open('lc_a_ids.json','w'))
for r in sorted(T,key=lambda r:r['ctime']): print(r['ctime'],r[NM][:75],'|',who(r['caid']),'| would write',r['rowid'])
