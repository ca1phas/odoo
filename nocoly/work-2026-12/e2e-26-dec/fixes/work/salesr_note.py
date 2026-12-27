"""write a repair down:  note('E2E-…', line for REPAIRS.md, repair in plain words, how it was proven)     fixes/repaired.json is changed under its lock, other entries stay"""
import sys, json, os, fcntl, datetime
F = '/tmp/claude-0/s/540252497051/scratchpad/uft/fixes'; HEAD = '## Lane salesr, 27 December 2026, from 01:15 (delivery and cancel at the same moment, invoices of several orders, addresses, sets, project margins, small ones)'
def note(ids, line, repair, retest, at=None):
    t = at or (datetime.datetime.utcnow() + datetime.timedelta(hours=8)).strftime('%Y-%m-%d %H:%M')
    with open(f'{F}/repaired.lock', 'w') as l:
        fcntl.flock(l, fcntl.LOCK_EX); r = open(f'{F}/REPAIRS.md', encoding='utf-8').read()
        if HEAD not in r: r = r.rstrip('\n') + f'\n\n{HEAD}\n\nScripts: `fixes/work/salesr_*`.\n\n'
        i = r.index(HEAD); j = r.find('\n## ', i + 5); body = r[i:j if j > 0 else len(r)].rstrip('\n'); tail = r[j:] if j > 0 else ''; r = r[:i] + body + ('\n' if body.rstrip().split('\n')[-1].startswith('- ') else '\n\n') + '- ' + line + '\n' + tail; open(f'{F}/REPAIRS.md', 'w', encoding='utf-8').write(r)
        d = json.load(open(f'{F}/repaired.json', encoding='utf-8'))
        for k in ([ids] if isinstance(ids, str) else ids): d[k] = dict(repaired=t, repair=repair, retest=retest)
        json.dump(d, open(f'{F}/repaired.json.new', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(f'{F}/repaired.json.new', f'{F}/repaired.json')
    print('noted', ids, len(d))
