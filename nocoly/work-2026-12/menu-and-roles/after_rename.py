import json,os,sys
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/nav'); from rename import E,G
P='/tmp/claude-0/s/904649822862/scratchpad/nav/plan.py'; t=open(P,encoding='utf-8').read()
for o,n in E.items(): t=t.replace("'"+o+"'","'"+n+"'")
for o,n in G.items(): t=t.replace(" ('"+o+"', ["," ('"+n+"', [")
open(P,'w',encoding='utf-8').write(t)
U='/tmp/claude-0/s/904649822862/scratchpad/uat/'; m=json.load(open(U+'snap/menu.json'))
for r in m:
    if r['name'] in E: r['alias']=E[r['name']]
json.dump(m,open(U+'snap/menu.new','w'),ensure_ascii=False); os.replace(U+'snap/menu.new',U+'snap/menu.json')
t=open(U+'fixlib.py',encoding='utf-8').read(); a="_menu = {r['name']: r for r in json.load(open(f'{UAT}/snap/menu.json'))}\n"; assert t.count(a)==1
if 'renamed on 25 Dec' not in t: t=t.replace(a,a+"_menu.update({r['alias']: r for r in list(_menu.values()) if r.get('alias') and r['alias'] not in _menu})      # renamed on 25 Dec\n"); open(U+'fixlib.new','w',encoding='utf-8').write(t); os.replace(U+'fixlib.new',U+'fixlib.py')
L=', '.join(f'{o} = {n}' for o,n in {**E,**G}.items())
g=open(U+'FIX-GUIDE.md',encoding='utf-8').read()
if 'Renamed on 25 Dec' not in g: g+=f'\n**Renamed on 25 Dec, 17:46** (Travis): {L}. The tools take the old and the new name; on the screen stands the new one.\n'; open(U+'FIX-GUIDE.new','w',encoding='utf-8').write(g); os.replace(U+'FIX-GUIDE.new',U+'FIX-GUIDE.md')
g=open(U+'GUIDE.md',encoding='utf-8').read()
if 'Renamed on 25 Dec' not in g: i=g.index('## 3'); g=g[:i]+f'Renamed on 25 Dec: {L}. The tools take both names; on the screen stands the new one.\n\n'+g[i:]; open(U+'GUIDE.new','w',encoding='utf-8').write(g); os.replace(U+'GUIDE.new',U+'GUIDE.md')
print('tools and testers know both names')
