"""CLAIMS.md after the roles and the dates   claims3.py <used> <hh:mm>   (works on the version in the clone)"""
import sys
p='/tmp/claude-0/s/904649822862/scratchpad/pr2/clone/nocoly/CLAIMS.md'; used,at=sys.argv[1:3]; L=open(p,encoding='utf-8').read().split('\n')
def row(start): k=[i for i,x in enumerate(L) if x.startswith(start)]; assert len(k)==1,(start,len(k)); return k[0]
del L[row('| 2026-12-25 19:45 | 2026-12-25 22:00 | hong (Travis) | Roles of the whole app')]
del L[row('| 2026-12-25 20:15 | 2026-12-26 12:00 | hong (Travis) | Dates of the whole app')]
k=row('| 2026-12-25 | hong (Travis) | Everyone | *Workflow runs of December:*'); L[k]=f'| 2026-12-25 | hong (Travis) | Everyone | *Workflow runs of December:* the limit was raised to 1,500,000; {used} were used at {at} | |'
k=row('| 2026-12-25 | hong (Travis) | Everyone | Worksheet **Operation Deck**')+1
L[k:k]=['| 2026-12-25 | hong (Travis) | Everyone | **Dates, new rule of Travis:** every date is shown as *DD/MM/YYYY*, every date with a time as *DD/MM/YYYY hh:mm:ss AM/PM*, in English. It replaces the rule of 15 December. The fields, the charts, the printed dates and the texts of 14 workflows are changed (list in `DATE-FORMATS-2026-12.md`); stored values are not. **For a new date field** run `python3 nocoly/build/date_formats.py fields "<Worksheet>"`. In a workflow a date now reads `2026-12-25 00:00:00`: keep the first ten letters before you put it into a text (`BUILDING.md` › *Dates*) | |',
 '| 2026-12-25 | hong (Travis) | Everyone | **Roles:** all 30 roles are set as planned, a role *CEO* is added; no member was added or taken out (`worksheets/44-role-plan.md`, page `artifacts/ems-role-plan/index.html`). Nobody loses anything today: a role does not limit an administrator. A new worksheet or view is closed to every role until somebody opens it, a new button is open to everybody who can open the record: please set them when you build one, or write it here | |',
 '| 2026-12-25 | hong (Travis) | Inventory | *WMSB-B5:* both small points are done (21:22). The three notices write the number of the rule as plain text, and a refused *Unarchive* also sends its reason to the screen. The pop-up cannot be seen in our test browser, please look at it once. *For Casimir:* in *Inventory - A second reordering rule for the same product and place is archived* one code step, *What to say*, was added before the notice; nothing else in it changed | |']
k=row('| 2026-12-25 | hong (Travis) | All modules | The user-flow test of 24–25 December')
L.insert(k,'| 2026-12-25 | hong (Travis) | All modules | The settings of all 30 roles and the new role *CEO* (`worksheets/44-role-plan.md`), tested with *Select Role* as seven roles; all dates in the form DD/MM/YYYY hh:mm:ss AM/PM (`DATE-FORMATS-2026-12.md`), 1,216 workflows read afterwards without a failed run | this commit |')
i=row('| Released | Holder | Module')+2; j=i
while j<len(L) and L[j].startswith('|'): j+=1
while j-i>10: j-=1; print('oldest line taken out:',L[j][:90]); del L[j]
open(p,'w',encoding='utf-8').write('\n'.join(L)); print('claims written',j-i,'released')
