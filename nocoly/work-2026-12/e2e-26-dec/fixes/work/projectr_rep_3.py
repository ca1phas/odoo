import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from projectr_rep import *
def add(key,more):
    p=f'{U}/fixes/REPAIRS.md'; t=open(p,encoding='utf-8').read(); i=t.index(HEAD); a=t.index(f'- **{key}** · ',i); b=t.index('\n',a); x=t[a:b][len(f'- **{key}** · '):]
    if more not in x: line(key,x+more)
if __name__=='__main__':
    add('E2E-PRJ-B8',' · test: E2E-PRJ-17 run 5, 7 of 7, step 1 with it; a task made on the board of a project on the deck is noted too · 40 older tasks have no note, all test records (35 TEST, 5 UAT): left as they are')
    add('E2E-MASTER-B7',' · test: E2E-MASTER-18 run 2, 12 of 12'); add('E2E-MASTER-B8',' · test: E2E-MASTER-18 run 2, 12 of 12')
    done('E2E-PRJ-B8','A stage that a workflow gives a task is noted as well, so every task that stands in a stage is in the Burndown.','E2E-PRJ-17 passes with new records, all 7 steps: a private task that is given a project gets its line in Task Stage Changes and is counted.')
    done('E2E-MASTER-B7','The role Product Manager no longer opens the page Settings. Nothing else in the role was changed.','E2E-MASTER-18 passes, all 12 steps: Settings is open to the twelve set-up roles only. All 34 roles were compared cell by cell before and after.')
    done('E2E-MASTER-B8','Accountant, Invoicing and Accounting Read-only can open Valuation Adjustments: they see everything and change nothing.','E2E-MASTER-18 passes, all 12 steps, with this list open in the three roles.')
