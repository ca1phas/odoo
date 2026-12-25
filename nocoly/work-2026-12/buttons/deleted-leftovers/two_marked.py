"""step 3: the two hidden buttons whose workflows others run: a name that says so.  Everything else on them is compared."""
import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
from btnlib import *
TWO=[('Reordering Rules','6ac5be1d5e337edf2bf1f756','6ac5be1dacc2cad9b036c5d4','Order one – do not delete','Orders what one reordering rule needs. Nobody sees this button: eight workflows run it, the daily replenishment among them. Deleting it would delete their workflow too.'),
     ('Bank Transactions','6b20d6d96833155b66a66d18','6b20d6d9663670b2ce527c24','Validate one – do not delete','Validates one bank transaction. Nobody sees this button: the button Validate and the reconciliation models run it. Deleting it would delete their workflow too.')]
for w,i,p,name,desc in TWO:
    ws=ws_id(w); b=[x for x in buttons(ws) if x['btnId']==i][0]; f0=wf_info(p); a,moved,missed=save(ws,b,{'name':name,'desc':desc}); f1=wf_info(p)
    print(w,'›',b['name'],'->',a['name'],'| anything else moved',moved or 'no','| not stored',missed or 'nothing','| workflow before/after',(f0['name'],f0['on'],f0['version'])==(f1['name'],f1['on'],f1['version']),f1['name'],f1['on'])
    change_log(kind='button',id=i,name=f'{w}: {name}',finding='BUTTONS',lane='dates',what=f"kept and marked: its workflow {p} is run by other workflows; before it was called {b['name']}",before='')
