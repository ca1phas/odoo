# read only: the live workflows now against the copy taken before the change (mail/live): only the new step and the content of the email step may differ
import sys, json
sys.path[:0] = ['/tmp/claude-0/s/540252497051/scratchpad/uft/mail', '/tmp/claude-0/s/540252497051/scratchpad/uft']
import fixlib, mails
from hap_cli.core import flow_node
from concurrent.futures import ThreadPoolExecutor
def now(wf):
    rows = [r for r in flow_node.summarize_flow_nodes(flow_node.get_nodes(fixlib.s, wf), wf)['nodes'] if not r.get('detached')]
    det = {}
    for r in rows:
        g = flow_node.get_node_detail(fixlib.s, wf, r['id'], r['type']); det[r['id']] = g.get('data', g)
    return wf, rows, det, fixlib.wf_info(wf)
mine = {}
for k, m in mails.M.items():
    if 'after' in m: mine.setdefault(m['wf'], []).append(m)
good = 0
with ThreadPoolExecutor(5) as ex:
    for wf, rows, det, info in ex.map(now, mine):
        old = json.load(open(mails.U + '/mail/live/' + wf + '.json')); bad = []
        new = [r['id'] for r in rows if r['id'] not in old['det']]
        if sorted(r['name'] for r in rows if r['id'] in new) != sorted(m['step'] for m in mine[wf]): bad.append('new steps ' + str(new))
        if [r['id'] for r in rows if r['id'] not in new] != [r['id'] for r in old['rows']]: bad.append('order of the old steps')
        for i, d in old['det'].items():
            diff = fixlib._keys(fixlib._canon(fixlib._clean(d)), fixlib._canon(fixlib._clean(det.get(i, {}))))
            allowed = i in [m['mail'] for m in mine[wf]] and all('isRichText' in x or 'fieldValue' in x for x in diff) and len(diff) <= 2
            if diff and not allowed: bad.append(d.get('name', i) + ': ' + str(diff[:3])[:200])
        if info['status'] != 2 or not info['on']: bad.append('not live')
        if bad: print(info['name'], bad)
        else: good += 1
print('as intended:', good, 'of', len(mine), 'workflows')
last = [json.loads(l) for l in open(mails.U + '/fixes/changes.jsonl', encoding='utf8')]
q = [x for x in last if x.get('id') == mails.Q and x.get('finding') == 'MAIL-DESIGN'][-1]
print('quotation still at the version of 16:05:', fixlib.wf_info(mails.Q)['version'] == q['after'])
