"""write a repair down: masterr_note.py <id> <<'T'  line for REPAIRS.md / ---- / repair / ---- / retest  (an empty repair: REPAIRS.md only)"""
import sys, os, json, fcntl, datetime
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fid = sys.argv[1]; line, repair, retest = ([x.strip() for x in sys.stdin.read().split('\n----\n')] + ['', ''])[:3]
at = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).strftime('%Y-%m-%d %H:%M')
with open(R + '/repaired.lock', 'w') as l:
    fcntl.flock(l, fcntl.LOCK_EX); p = R + '/REPAIRS.md'; t = open(p, encoding='utf-8').read(); H = '## Lane masterr, 26 December 2026, from 23:00'
    if H not in t: t = t.rstrip('\n') + f'\n\n{H}\n\nScripts: `fixes/work/masterr_*`.\n'
    if '\n## ' in t.split(H, 1)[1]: a, b = t.split(H, 1); i = b.index('\n## '); t = a + H + b[:i].rstrip('\n') + '\n' + line + '\n' + b[i:]
    else: t = t.rstrip('\n') + '\n' + ('' if t.rstrip().endswith('masterr_*`.') is False else '\n') + line + '\n'
    open(p, 'w', encoding='utf-8').write(t)
    if repair:
        q = R + '/repaired.json'; d = json.load(open(q, encoding='utf-8')); d[fid] = {**d.get(fid, {}), 'repaired': at, 'repair': repair, 'retest': retest}
        json.dump(d, open(q + '.t', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.rename(q + '.t', q)
print('noted', fid, at)
