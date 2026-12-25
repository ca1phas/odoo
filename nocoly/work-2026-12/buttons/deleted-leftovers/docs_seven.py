"""the documents after the deletion of the leftover buttons"""
import re,os
N='/home/user/odoo/nocoly/'
def edit(p,pairs):
    s=open(N+p,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(N+p,'w',encoding='utf-8').write(s); print('changed',p)
s=open(N+'worksheets/45-buttons.md',encoding='utf-8').read(); i=s.index('- **Seven leftovers that nobody sees**'); j=s.index('- *POS Orders* › Send Receipt was meant',i)
s=s[:i]+'''- **Seven leftovers that nobody saw.** Travis let them go on 26 Dec, on condition that nothing breaks. **Five are deleted** (26 Dec, 02:07): Leads › Quotation
  `6ab0cbf4bd43f55762c78575` and the second Won `6ab3475bbd43f55762240a11`, Purchase Orders › the old Create Bill `6b1fa9917b41a95eb722a70c` (seven views still named it, taken out first),
  Manufacturing Orders › the old Print Labels `6b2ac95760452c88e555b6c7`, Vehicles › the old Email the Drivers `6b2b5a6cbb0a1fd6d9c352b8`. The workflows of three of them went with them.
- **Two stay, hidden, and say so in their name**, because ten live workflows run through theirs: Reordering Rules › *Order one – do not delete* `6ac5be1d5e337edf2bf1f756` (eight, the
  daily replenishment among them) and Bank Transactions › *Validate one – do not delete* `6b20d6d96833155b66a66d18` (two: the button *Validate* and the reconciliation models).
'''+s[j:]
k=s.index('## 3 · Who may press them')
s=s[:k]+'''### Before you delete a button

1. `python3 nocoly/build/buttons.py callers "Worksheet > Button"` reads every workflow of the app and names those that would break. HAP deletes the workflow of a button together with
   the button, at once, and a workflow that runs the deleted one fails from then on; nothing warns you (tried on 26 Dec with two trial buttons).
2. Take the button out of `actions` and `detailbtns` of the views that name it; the same command lists them.
3. Delete it. It lies in the trash of the worksheet: Set Worksheet › Custom Action › trash. *Restore* brings back the button and its workflow with every step, but switched off: publish the
   workflow again. Roles keep the id in their list of closed buttons, which does no harm.

'''+s[k:]
open(N+'worksheets/45-buttons.md','w',encoding='utf-8').write(s); print('changed 45-buttons.md')
edit('BUILDING.md',[('- **Text on a coloured button is always white**, and an icon name HAP does not know shows nothing.\n','''- **Text on a coloured button is always white**, and an icon name HAP does not know shows nothing.
- **Deleting a button deletes its workflow at once, and every workflow that runs that one as a sub-process fails from then on** (status 4, no warning). Look first:
  `build/buttons.py callers`. `OptionWorksheetBtn` `optionType` 9 puts the button into the trash (`GetWorksheetBtns` with `status` 9 lists it), 11 brings it back, 999 deletes it for good.
  After 11 the workflow is there with all its steps, but off: publish it. Renaming a button leaves the name of its workflow as it is (26 Dec 2026).
- **A hidden button is not always a leftover.** Two carry workflows that others run (`worksheets/45-buttons.md` › 2). HAP hands hidden buttons to no page that asks for the buttons of a record.
''')])
edit('DECISIONS.md',[('| 26 Dec 2026 | **Seven hidden leftovers stay until Travis says delete** | A deleted button does not come back | Claude |','| 26 Dec 2026 | ~~**Seven hidden leftovers stay until Travis says delete**~~ | ~~A deleted button does not come back~~ (wrong: it does, from the trash). Settled the same night, next line | Claude |\n| 26 Dec 2026 | **Five hidden leftover buttons deleted; two kept and renamed *… – do not delete*** | Travis: "can delete but make sure there is no any issue after delete". The workflows of the two are run by ten others, the daily replenishment and the bank validation among them; HAP deletes a workflow together with its button | Travis |')])
s=open(N+'CONTEXT.md',encoding='utf-8').read(); m=re.search(r'\n  \*\*Waits for Travis:\*\* the word to delete seven hidden leftovers named there\.\n',s); assert m; s=s.replace(m[0],'\n  Five hidden leftovers are deleted (26 Dec, 02:07); two stay hidden because ten workflows run through theirs.\n'); open(N+'CONTEXT.md','w',encoding='utf-8').write(s); print('changed CONTEXT.md')
