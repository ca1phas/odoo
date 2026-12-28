#!/usr/bin/env python3
"""Who is told when a workflow fails: the boxes *Workflow Owner* and *Notify Others* of every workflow of an app, also of the workflows that
are switched off and of the sub-processes (TRANSFER-TO-CUSTOMER.md). It only reads.

    python3 nocoly/build/workflow_owners.py count                                 how many workflows each person has, box by box
    python3 nocoly/build/workflow_owners.py check --only "Full Name|Full Name"    every workflow with anybody else, or nobody, in a box

    --app <app id>       another app than EMS, for example the customer's copy
    --profile <name>     another hap-cli profile than `nocoly`

Before an app is handed over, `check` with the customer's people must end with "0 to change". One request per workflow: about four minutes for EMS
(1,373 workflows, 27 Dec 2026). Needs hap-cli."""
import argparse, collections, concurrent.futures as cf, sys, time
from hap_cli.core import workflow
from hap_cli.core.session import Session

a = argparse.ArgumentParser(); a.add_argument('do', choices=['count', 'check']); a.add_argument('--only', default='')
a.add_argument('--app', default='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'); a.add_argument('--profile', default='nocoly'); a = a.parse_args()
if a.do == 'check' and not a.only: sys.exit('check needs --only "Full Name|Full Name": the people who may stand there')
s = Session.load(a.profile); BOXES = (('agents', 'Workflow Owner'), ('errorNotifiers', 'Notify Others'))


def read(f):
    for k in range(4):
        try:
            c = workflow.get_process_config(s, f['id'])
            return f, [[p.get('fullName') or p.get('roleName') or p.get('accountId') or '?' for p in c.get(box) or []] for box, _ in BOXES]
        except Exception as e: err = e; time.sleep(1 + k)
    return f, str(err)[:120]


flows = workflow.get_process_list(s, a.app, page_size=0)['data']
with cf.ThreadPoolExecutor(12) as ex: got = list(ex.map(read, flows))
unread = [(f['name'], e) for f, e in got if isinstance(e, str)]; got = [(f, e) for f, e in got if not isinstance(e, str)]
print(time.strftime('%d/%m/%Y %H:%M'), '|', len(flows), 'workflows,', sum(bool(f.get('enabled')) for f in flows), 'on |', len(unread), 'not read')
for n, e in unread: print('   not read:', n, '|', e)
if a.do == 'count':
    for i, (_, box) in enumerate(BOXES):
        all_, on = collections.Counter(), collections.Counter()
        for f, e in got:
            for p in set(e[i]) or {'(nobody)'}: all_[p] += 1; on[p] += bool(f.get('enabled'))
        print(box + ':', ' | '.join(f'{p} {n} ({on[p]} on)' for p, n in all_.most_common()))
else:
    ok = {p.strip() for p in a.only.split('|') if p.strip()}; left = [(f, e) for f, e in got if any(not b or set(b) - ok for b in e)]
    for f, e in left: print('   ', 'on ' if f.get('enabled') else 'off', '|', f['name'], '|', ' | '.join(f"{box}: {', '.join(b) or '(nobody)'}" for (_, box), b in zip(BOXES, e)), '|', f['id'])
    print(len(left), 'to change'); sys.exit(1 if left or unread else 0)
