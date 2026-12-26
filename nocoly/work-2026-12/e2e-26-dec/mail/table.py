# the table of README.md: which workflow, which new step, the version before (from fixes/changes.jsonl)
import sys, json
sys.path[:0] = ['/tmp/claude-0/s/540252497051/scratchpad/uft/mail', '/tmp/claude-0/s/540252497051/scratchpad/uft']
import mails
from hap_cli.core.session import Session
from hap_cli.core import flow_node
first = {}
for line in open(mails.U + '/fixes/changes.jsonl', encoding='utf8'):
    x = json.loads(line)
    if x.get('finding') == 'MAIL-DESIGN': first.setdefault(x['id'], x)
s = Session.load('nocoly'); out = []
for k, m in mails.M.items():
    nodes = flow_node.summarize_flow_nodes(flow_node.get_nodes(s, m['wf']), m['wf'])['nodes']
    step = [r['id'] for r in nodes if r['name'] == m['step']]
    out.append('| %s | %s | %s | %s %s | %s | %s |' % (k, first[m['wf']]['name'], m['wf'], m['step'], step[0] if len(step) == 1 else step, first[m['wf']]['before'], m['own']))
print('\n'.join(out))
