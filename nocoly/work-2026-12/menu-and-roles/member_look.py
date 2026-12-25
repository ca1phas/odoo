import sys,json,collections,copy; sys.argv=['x','none']
from roles_set import *; import rl
rl.IDS.clear(); rid=next(x for x in [M['Member']['roleId']]); now=rl.model(rid); json.dump(now,open('member_now.json','w'),ensure_ascii=False)
want=target('Member',copy.deepcopy(M['Member'])); x=rl.diff(want,now); print('differs from what was wanted:',len(x),collections.Counter(k[1] if len(k)<4 else k[3] for k in x)); 
vis={s['sheetName'] for s in now['sheets'] if any(v['canRead'] for v in s['views'])}; print('visible lists',sorted(vis)); print('on visible lists:',[(k,v) for k,v in x.items() if k[0] in vis][:12]); print('examples',list(x.items())[:4])
print('general:',{k:now[k]['enable'] for k in now if k.startswith(('general','gneral'))})
