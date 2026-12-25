"""the guide of nocoly/work-2026-12: the new folders and counts.  Run after copy_new.py write."""
import os,re,glob
P='/home/user/odoo/nocoly/work-2026-12/README.md'; W=os.path.dirname(P); s=open(P,encoding='utf-8').read()
py=[p for p in glob.glob(W+'/**/*.py',recursive=True)]; wr=re.compile(r'UpdateWorksheetRow|SaveWorksheetControls|save_controls|\.publish\(|SaveWorksheetView|SaveWorksheetBtn|AddWorksheet|record.{0,6}(create|update|delete)|startProcess|\.change\(|save_view|press\(|cli\(',re.S)
live=sum(1 for p in py if wr.search(open(p,encoding='utf-8',errors='replace').read()))
s=s.replace('# Work files of 24 and 25 December 2026','# Work files of 24 to 26 December 2026').replace('Claude wrote for Travis in these two days','Claude wrote for Travis in these days').replace('the roles and changing the dates. They are','the roles, changing the dates and giving the buttons one look. They are')
s=re.sub(r'\*\*Look here to see how something was done\. Do not run a script again: [\d,]+ of the [\d,]+ Python files change the live app, and they did their\nwork once\.\*\*',f'**Look here to see how something was done. Do not run a script again: about {round(live,-1):,} of the {len(py):,} Python files change the live app, and they did their\nwork once.**',s); assert f'{len(py):,}' in s
a='| `dates/` | the trials and the change of all dates |'; assert s.count(a)==1
if '`buttons/`' not in s: s=s.replace(a,'| `buttons/` | the look at every custom button, the trials with its picture, the change of colour, icon, order and menus, the check by role | `../worksheets/45-buttons.md`, `../build/buttons.py`, `../artifacts/ems-buttons/` |\n'+a)
s=s.replace(a,'| `dates/` | the trials and the change of all dates; from the night of 25 December also the check of all totals and the repair of a lot on two shelves (`balances.py`, `all_totals.py`, `m2m_totals.py`, `lotfix*.py`, `twoshelf*.py`) |')
u='guides for the testers (`GUIDE.md`, `RUN.md`) and for the repairs (`FIX-GUIDE.md`)'; assert s.count(u)==1 or 'LAST14.md' in s; s=s.replace(u,'guides for the testers (`GUIDE.md`, `RUN.md`), for the repairs (`FIX-GUIDE.md`) and for the last 14 jobs (`LAST14.md`)')
b='- `user-flow-test/hist.py`:'; assert s.count(b)==1
if 'all_totals.py`: ' not in s: s=s.replace(b,'- `dates/all_totals.py`: reads every total of the app (230) and compares it with the records it adds up; `balances.py` does it for the stock. Both only read.\n'+b)
open(P,'w',encoding='utf-8').write(s); print(len(py),'python files,',live,'change the app')
