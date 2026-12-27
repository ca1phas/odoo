"""Tasks > Parent Task and Blocked By: the conditions on the person in the choice rule had been wrapped twice (copied from the view as they come back)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *; from fixlib import _plain_ids
w = Sheet('Tasks', 'E2E-PRJ-B3', 'masterr')
def ch(c):
    a = c['advancedSetting']; a['filters'] = json.dumps(_plain_ids(json.loads(a['filters'])), ensure_ascii=False)
w.change({'Parent Task': ch, 'Blocked By': ch}, 'Tasks of a private project are offered again to those who may see them: the condition on the person had been wrapped twice')
for n in ('Parent Task', 'Blocked By'): print(n, re.findall(r'"dataType": ?26.*?"values": ?\[(.*?)\]', w.c(n)['advancedSetting']['filters'])[:3])
