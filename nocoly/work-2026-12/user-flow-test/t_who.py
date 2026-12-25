from fixlib import *
from fixlib import s
r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':'6ab361dbe54d2a34faaaa87b','getControlType':9}); r=r.get('data',r)
print([(x['controlName'],x.get('deleteTime')) for x in r['controls'] if x.get('deleteAccountId')])
import glob
for g in glob.glob('snap/**/*.json',recursive=True)[:400]:
    t=open(g).read()
    m=re.search(r'"accountId": ?"7d7cca22[^}]{0,200}?ull[nN]ame": ?"([^"]+)"',t) or re.search(r'"[fF]ull[nN]ame": ?"([^"]+)"[^}]{0,200}?7d7cca22',t)
    if m: print(m.group(1)); break
