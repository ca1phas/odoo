"""my changes in CLAIMS.md on top of the newest version (read from git), written to the working copy"""
import subprocess
p='/home/user/odoo/nocoly/CLAIMS.md'; s=subprocess.run(['git','show','FETCH_HEAD:nocoly/CLAIMS.md'],cwd='/home/user/odoo',capture_output=True,text=True,check=True).stdout; L=s.split('\n')
n=[l for l in L if l.startswith('| 2026-12-25 22:40 | 2026-12-26 12:00 | hong (Travis) | The last 14 jobs')]; assert len(n)==1; L.remove(n[0]); s='\n'.join(L)
k=[l for l in L if l.startswith('| 2026-12-26 | Module Owner, Inventory | Invoicing | Seen while testing landed costs')]; assert len(k)==1; old=k[0]; assert old.endswith('| |')
s=s.replace(old,old[:-1]+'hong (Travis), 26 Dec 01:25, for (1): only the open form shows the sales price. A workflow writes the cost once the line is saved: tried with a bill for TEST QA Part, 20.00 when it was saved and 10.00 after 2.5 seconds; a price typed by hand is kept. (2) is left for the module owner |')
a='MRP-B19 is tested when your last 14 jobs are done'; assert s.count(a)==1; s=s.replace(a,a+'. **hong, 26 Dec:** they are done, MRP-B19 included; what it does now stands in its row of the list')
h='| Released | Holder | Module | What changed | Commit |\n|---|---|---|---|---|\n'; assert s.count(h)==1
mine=open('/tmp/claude-0/s/904649822862/scratchpad/pr3/mine/CLAIMS.md',encoding='utf-8').read(); row=[l for l in mine.split('\n') if l.startswith('| 2026-12-26 | hong (Travis) | All modules | The last 14 jobs')][0]+'\n'
i=s.index(h)+len(h); T=(row+s[i:]).split('\n'); r=[x for x,l in enumerate(T) if l.startswith('| 2026')]
while len(r)>10: print('leaves the last ten:',T[r[10]][:90]); del T[r[10]]; r=[x for x,l in enumerate(T) if l.startswith('| 2026')]
open(p,'w',encoding='utf-8').write(s[:i]+'\n'.join(T))
