#!/usr/bin/env python3
"""Makes the result page of the EMS user-flow test out of the files of the running test.
   ./report.py                                    reads the workspace above this folder, writes data.json and standalone.html here
   ./report.py <workspace> <folder> ["<now>"]     the same for a copy (try/…), as if it were that time, for example "2026-12-27 12:30"
It only reads the workspace. A file that is being written at this moment is read again; what stays unreadable is left out, printed here and named at the end of the page."""
import collections, datetime, json, os, re, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
if len(sys.argv) not in (1, 3, 4): sys.exit(__doc__)
W, OUT = (Path(p).resolve() for p in sys.argv[1:3]) if len(sys.argv) > 1 else (HERE.parent, HERE)
NOW = sys.argv[3] if len(sys.argv) > 3 else time.strftime('%Y-%m-%d %H:%M', time.gmtime(time.time() + 8 * 3600))   # every time in the files is UTC+8
END, STATES, t0, unread = '2026-12-29 14:00', ('satisfied', 'repaired', 'partly', 'bug'), time.time(), []

# ---------- reading, and words
def n(x, one, many=None): return f"{x:,}\u00a0{one if x == 1 else many or one + 's'}"              # number and word stay on one line
def js(path):
    """a whole JSON file, None when it is not there; one that is just being written is read again"""
    for _ in range(8):
        try: return json.loads((W / path).read_text('utf-8', 'replace'))
        except FileNotFoundError: return None
        except ValueError: time.sleep(.2)
    unread.append(str(path))
def rows(path):
    """a file with one record per line; a last line that is not finished yet is left out"""
    if not (W / path).exists(): return []
    out, bad, L = [], 0, (W / path).read_text('utf-8', 'replace').split('\n')
    for i, l in enumerate(L):
        try: out += [json.loads(l)] if l.strip() else []
        except ValueError: bad += i < len(L) - 1
    if bad: unread.append(f'{path} ({n(bad, "line")})')
    return out
def when(at):
    m = re.match(r'\d{4}-(\d\d)-(\d\d)[ T](\d\d:\d\d)', str(at or ''))
    return f"{int(m[2])} {'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()[int(m[1]) - 1]}, {m[3]}" if m else str(at or '')
def cut(s, most): return s if len(s) <= most else s[:most - 1].rstrip() + '…'
def span(l):
    """5, 6, 7, 10 → steps 5 to 7, 10"""
    out = []
    for x in l: out[-1:] = [[out[-1][0], x]] if out and x == out[-1][1] + 1 else [*out[-1:], [x, x]]
    return ('steps ' if len(l) > 1 else 'step ') + ', '.join(str(a) if a == b else f"{a}{',' if b == a + 1 else ' to'} {b}" for a, b in out)
def clean(s): return re.sub(r'\s+', ' ', re.sub(r'\x1b\[[\d;]*m', '', str(s or '')).split('Call log:')[0]).strip()
def plain(c):
    """one check of a step in plain words"""
    l, g, w = (re.sub(r'( ·)+$', '', clean(c.get(k))) for k in ('label', 'got', 'want'))
    if c.get('pass'): return f'{l}: saved' if w == 'saved' else l if w == 'true' and (g in ('', 'true') or g[0] in '[{') else f"{l}: {g or 'empty'}"
    g = re.sub(r'^(true|false)( · |$)', '', g)
    if w == 'saved': return f'{l}: not saved. {g}'
    if w == 'true': return f'Not so: {l}' + (f'. Seen: {g}' if g else '')
    if w.startswith('refused'): return f'{l}: ' + ('accepted, but it should be refused' if g.startswith('SAVED') else f'{g} (another message was expected)')
    if w == 'the rule in the script': return f"{l}: {g or 'empty'}, which is not right"
    if m := re.fullmatch(r'/\^?(.*?)\$?/[a-z]*', w): w = m[1].replace('|', ' or ').replace('\\', '')
    w = re.sub(r'[\[\]{}"]', '', re.sub(r'":\s*', ' ', w).replace(',"', ', ')) if w[:1] == '[' else re.sub('^contains ', 'something with ', w)
    return f"{l}: {g or 'empty'}, expected {w or 'empty'}"
def seen(r):
    """what a step showed: what is wrong, the rest in one text, and why it stopped"""
    C, s = r.get('checks') or [], r.get('seen') or ''
    raw = '; '.join(f"{c['label']}: {c['got']}" + ('' if c['pass'] else f" (wanted {c['want']})") for c in C)
    said = s[len(raw):].strip('; ') if s.startswith(raw) else '' if C else s                     # what the tester wrote besides the checks
    said = '; '.join(x for x in clean(said).split('; ') if x and not re.fullmatch(r'after \d+ s', x))
    wrong, good = (list(dict.fromkeys(plain(c) for c in C if bool(c['pass']) == ok)) for ok in (False, True))
    more = [f'and {len(wrong) - 8} more'] if len(wrong) > 8 else []
    return [cut(x, 300) for x in wrong[:8]] + more, cut('; '.join(good + [said] * bool(said)), 420), cut(clean(r.get('note')), 300)

# ---------- the first test: flows, results, verdicts, findings
M = (js('modules.json') or {}).get('modules') or sys.exit(f'{W}/modules.json cannot be read: nothing was written')
hist = collections.defaultdict(list)                                                             # (flow, step) → every time it was done
for p in sorted((W / 'results').glob('*.jsonl')):
    if p.name != 'dev.jsonl':
        for r in rows(f'results/{p.name}'): hist[r['flow'], r['no']].append(r)
for l in hist.values(): l.sort(key=lambda r: r['at'])
def first(flow, no, at='9'):
    """the last result of a step in the first test, as it stood at that minute"""
    l = hist.get((flow, no)) or []; return next((r for r in reversed(l) if r['at'][:16] <= at), l[-1] if l else None)
def waits(k, flow, done, last):
    """why a flow has no verdict yet"""                                                           # shown as a label, so it begins with a capital
    x, all_ = int(flow['id'][-2:]) if k == 'extra' else 0, len(flow['steps'])                    # of the new set: 1-7 in two halves, 18-20 on a phone, 25-28 at night
    if NOW >= END: return f'Not finished, {done} of {all_} steps done' if done else 'Not tested'
    if done == all_: return 'All steps done, the verdict follows'
    if 1 <= x <= 7 and done and last[11:13] >= '12': return 'Evening half done, ' + ('waits for tomorrow morning' if last[:10] == NOW[:10] else 'the morning half is next')
    if not done and (1 <= x <= 7 or 25 <= x <= 28): return 'Waits for tonight' if NOW < END[:10] else 'The last evening is over'
    if not done and 18 <= x <= 20: return 'Waits for the phone test'
    return f'{done} of {all_} steps done' if done else 'Not yet'

REP, LOST = js('fixes/repaired.json') or {}, js('health/lost-findings.json') or []
FLOW, MODULE, FIND, UNTESTED, proof = {}, [], [], [], collections.defaultdict(list)
for k, m in M.items():
    plan, V = js(f'flows/{k}.json') or {}, js(f'verdicts/{k}.json') or {}; verdict = {v['id']: v for v in V.get('flows') or []}
    for x in [{**y, **{a: b for a, b in (REP.get(y['id']) or {}).items() if not y.get(a)}} for y in V.get('findings') or [] if not y.get('closed')] + [dict(y, flow='', step='', repaired=NOW[:10] + ' 19:40' if y['state'] == 'repaired' else '', repair=y.get('repair') or '', retest=y.get('test') or '') for y in LOST if y.get('module') == k and y['id'].startswith('LOST')]:
        FIND.append(dict(t='finding', m=k, **{y: x.get(y) or '' for y in ('id', 'flow', 'step', 'kind', 'title', 'effect', 'happens', 'should', 'repeat', 'cause', 'where', 'owner', 'evidence', 'old', 'repair', 'retest')}, times=x.get('times_seen') or 0, repaired=when(x.get('repaired'))))
    for f in plan.get('flows') or []:
        v, steps, done = verdict.get(f['id']) or {}, [], []
        for s in f['steps']:
            o = {y: s[y] for y in ('no', 'do', 'where', 'expect')}
            for c in s.get('covers') or []: proof[c] += [f['id']] * (f['id'] not in proof[c])
            if r := first(f['id'], s['no']): done.append(r['at']); o.update({a: b for a, b in zip(('r', 'wrong', 'seen', 'note'), (r['result'], *seen(r))) if b})
            steps.append(o)
        FLOW[f['id']] = dict(t='flow', m=k, id=f['id'], name=f['name'], who=f['who'], goal=f['goal'], v=v.get('verdict') or '', why=v.get('why') or '', done=len(done), wait='' if v else waits(k, f, len(done), max(done, default='')),
                             records=v.get('records') or [], skipped=v.get('not_tested') or [], findings=v.get('findings') or [], steps=steps)
        for x in v.get('not_tested') or []:
            q = re.match(r'(?i)steps? (\d[\d, and-]*):\s*(.+)', x); UNTESTED.append(dict(t='untested', m=k, item=f"{f['name']}, step {q[1]}" if q else f['name'], why=q[2] if q else x))
    UNTESTED += [dict(t='untested', m=k, item=x['item'], why=x['why']) for x in plan.get('not_covered') or []]
    for f in FLOW.values():                                                                      # how it is now: repaired when everything the first test found is repaired; `first` keeps what it said
        if f['m'] != k or f['v'] not in ('partly', 'bug'): continue
        own = [x for x in FIND if x['flow'] == f['id'] or x['id'] in f['findings']]; f['first'] = f['v']
        if own and all(x['repaired'] for x in own): f['v'] = 'repaired'
        elif not own and f['findings'] and not f['skipped']: f['v'] = 'satisfied'
        elif own and all(x['repaired'] for x in own if x['kind'] == 'bug'): f['v'] = 'partly'      # the bugs are repaired, only something small is left
    mine = [f['v'] for f in FLOW.values() if f['m'] == k]
    MODULE.append(dict(t='module', id=k, name=m['name'], wait=mine.count(''), **{s: mine.count(s) for s in STATES}))
order = list(M); FIND.sort(key=lambda x: (x['kind'] != 'bug', bool(x['repaired']), order.index(x['m']), int(re.sub(r'\D', '', x['id'].split('-')[-1]) or 0)))

# ---------- the rounds: the same flows again, compared with the first test as it stood when the replay ran
ROUND, HIST, FAILED, DIFFER = [], collections.defaultdict(list), {}, []
def missed(row, turn=None):
    """what was seen when a step went wrong"""
    if not row: return cut('This step was not reached. ' + clean(' '.join((turn or {}).get('note') or [])), 300).strip()
    wrong, good, note = seen(row); return cut('; '.join(wrong + [note] * bool(note)) or good, 300)
for d in sorted((d for d in (W / 'rounds').glob('*') if d.is_dir() and d.name[0].isdigit()), key=lambda d: int(re.match(r'\d+', d.name)[0])):
    flows = same = other = 0; spans, known = [], len(FAILED)
    for k in M:
        runs = collections.defaultdict(lambda: collections.defaultdict(dict))
        for r in rows(f'rounds/{d.name}/{k}.jsonl'): runs[r['flow']][r['run']][str(r['no'])] = r
        for f in (f for f in FLOW.values() if f['m'] == k):
            a, b = js(f"rounds/{d.name}/{f['id']}.json"), js(f"rounds/{d.name}/{f['id']}b.json")
            if not a: continue                                                                   # not repeated yet, or still running
            turns, mine, tries, top = [a] + [b] * bool(b and b['at'] >= a['at']), runs[f['id']], [], 10**9   # an older second try belongs to an older first try
            for t in reversed(turns):                                                            # the rows of a try: the last run with the same results
                got = {str(x): y for x, y in t['got'].items()}
                run = next((x for x in sorted(mine, reverse=True) if x < top and {y: z['result'] for y, z in mine[x].items()} == got), None)
                top = run or top; tries.insert(0, (got, mine[run] if run else {}, t)); end = datetime.datetime.strptime(t['at'], '%Y-%m-%d %H:%M')
                spans += [t['at'], (end - datetime.timedelta(seconds=t.get('secs') or 0)).strftime('%Y-%m-%d %H:%M')]
                for x in t.get('failed') or []:                                                  # one failed run can stand in the files of several flows
                    q = re.search(r'run (\S+) wf', x); FAILED.setdefault(q[1] if q else x, dict(t='failed', round=d.name, flow=f['id'], text=cut(clean(x.removeprefix('FAILED ')), 400)))
            flows += 1
            for s in f['steps']:
                no, was = str(s['no']), first(f['id'], s['no'], a['at'])
                if not was or was['result'] == 'skip' or tries[0][0].get(no) in ('looked', 'skip'): continue   # judged by the eye, or not tested: not repeated
                good = was['result'] == 'pass'; ok = [(got.get(no) == 'pass', '' if got.get(no) == 'pass' else missed(z.get(no), t), got.get(no) in ('blocked', None)) for got, z, t in tries]
                eq = all(x == good for x, *_ in ok); same += eq; other += not eq; HIST[f['id'], s['no']].append((d.name, was, good, eq, ok))
    if flows:
        a, b = when(min(spans)), when(max(spans))
        ROUND.append(dict(t='round', n=d.name, when=' to '.join(x.replace(' ', '\u00a0') for x in (a, b[-5:] if a[:-7] == b[:-7] else b)), flows=flows, same=same, other=other, failed=len(FAILED) - known))
for (id, no), H in sorted(HIST.items()):
    if all(eq for *_, eq, _ in H): continue
    _, was, good, _, _ = H[0]; tries = [dict(n='First test', ok=good, seen='' if good else missed(was))]; follows = [good or was['result'] == 'blocked']
    for name, _, _, _, ok in H:
        for i, (x, y, z) in enumerate(ok): tries.append(dict(n=f'Round {name}' + ', second try' * i, ok=x, seen=y)); follows.append(x or z)
    _, _, good, _, ok = H[-1]; now = [x for x, *_ in ok]; cause = next((x for x in reversed(DIFFER) if x['flow'] == id), None)
    if all(follows) and cause: cause['after'].append(no); continue                                # it could not start only because an earlier step of the flow had failed: it stands with that step
    DIFFER.append(dict(t='differ', id=f'{id}.{no}', flow=id, no=no, state='broken' if good and not any(now) else 'works' if not good and all(now) else 'unstable', right=sum(x['ok'] for x in tries), of=len(tries), after=[], tries=tries))
for x in DIFFER: x['after'] = span(x['after']) if x['after'] else ''
place = {id: i for i, id in enumerate(FLOW)}; DIFFER.sort(key=lambda x: (('broken', 'unstable', 'works').index(x['state']), place[x['flow']], x['no']))

# ---------- the health of the books and the stock, before the test and now
full = lambda bad: {k: v for k, v in (bad or {}).items() if v}
group = lambda check: 'The stock' if check.startswith('stock balances') else 'Document numbers' if 'stands twice' in check else 'The books'
FINE = {'The books': lambda x: f"Debit and credit are equal, RM\u00a0{x['debit']:,.2f} on each side. Every posted entry balances.",
        'The stock': lambda x: f"All {x['rows']['Stock']:,} stock balances are equal to their movements.", 'Document numbers': lambda x: 'No document number stands twice.'}
def health(x, what):
    say = []
    for k, v in full(x['bad']).items():
        if group(k) != what: continue
        examples = cut('; '.join((list(v) if 'stands twice' in k else [clean(y) for y in v.values()])[:3]), 260)
        say.append(f"Debit and credit differ by RM {v.get('all')}." if k == 'the books as a whole' else f'{k[0].upper()}{k[1:]}: {len(v):,}, for example {examples}.')
    return ' '.join(say) or FINE[what](x)
def totals(l):
    if not l: return 'Every total that can be checked is the sum of its records.'
    return ('1 total is not the sum of its records: ' if len(l) == 1 else f'{len(l):,} totals are not the sum of their records: ') + '; '.join(f'{x[0]} › {x[1]} ({x[3]:,} of {x[4]:,} records)' for x in l[:6]) + '.'
L = sorted((x for p in (W / 'health').glob('ledger-*.json') if p.name != 'ledger-base.json' and (x := js(f'health/{p.name}'))), key=lambda x: x['at'])
base = full(js('health/ledger-base.json')); before = next((x for x in L if full(x['bad']) == base), L[0] if L else None); now = L[-1] if L and L[-1]['at'] > before['at'] else None; HEALTH = []
for what in FINE if before else ():
    new = [i for k, v in full(now['bad']).items() if group(k) == what for i in v if i not in before['bad'].get(k, {})] if now else []
    HEALTH.append(dict(t='health', what=what, before=health(before, what), now=health(now, what) if now else '', worse=bool(new)))
T = [x for p in sorted((W / 'health').glob('totals-*.json')) if (x := js(f'health/{p.name}')) is not None]
if T: HEALTH.append(dict(t='health', what='Totals', before=totals(T[0]), now=totals(T[-1]) if len(T) > 1 else '', worse=bool({x[2] for x in T[-1]} - {x[2] for x in T[0]})))
for h in HEALTH: h['now'] = 'The same.' if h['now'] == h['before'] else h['now']
U = [u for u in rows('usage.jsonl') if u.get('runs')]
if U: HEALTH.append(dict(t='health', what='Workflow runs', before=f"{U[0]['runs']:,} this month.", now=f"{U[-1]['runs']:,}, that is {U[-1]['runs'] - U[0]['runs']:,} more, by all users together. The month allows {U[-1]['runs_limit']:,}.", worse=False))

# ---------- never tested before
TOPIC = []
for l in (W / 'old/extra.md').read_text('utf-8').split('\n') if (W / 'old/extra.md').exists() else ():
    if q := re.match(r'- (NEW-G\d+) \((.*?)\): (.*?) => (.*)', l):
        P = [FLOW[i] for i in proof[q[1]]]; open_ = [f['wait'] for f in P if not f['v']]
        TOPIC.append(dict(t='topic', id=q[1], short=q[2], title=q[3], checks=q[4], flows=[f['id'] for f in P], v='' if open_ or not P else max((f['v'] for f in P), key=STATES.index), wait=open_[0] if open_ else 'No flow yet' if not P else ''))

# ---------- every screen opened: the latest visit of a screen counts
SCREEN = {}
for d in (W / 'sweep').glob('*'):
    for p in d.glob('*.jsonl') if d.is_dir() and not d.name.startswith('try') else ():
        for r in rows(f'sweep/{d.name}/{p.name}'):
            key = (r['kind'], r.get('wsId'), r.get('viewId'))
            if (r['kind'], d.name) != ('page', '1') and (key not in SCREEN or r['at'] >= SCREEN[key]['at']): SCREEN[key] = r   # in sweep 1 the pages had a wrong address
ids = {r['name']: r['id'] for r in js('snap/menu.json') or [] if r['type'] == 0}
views = [len(((js(f'snap/ws/{ids[x]}.json') or {}).get('info') or {}).get('views') or []) for m in M.values() for x in m['worksheets'] if x in ids]
S = list(SCREEN.values()); pages = sum(len(m['pages']) for m in M.values()); everything = sum(views) + sum(map(bool, views)) + pages if sum(views) else 0
name = lambda r: f"{r['ws']} › {r.get('view')}" if r['kind'] == 'view' else r['ws']
times = [(r['ms'], name(r), r['kind']) for r in S if r['kind'] != 'form' and r.get('ms')] + [(r[a], name(r), b) for r in S for a, b in (('formMs', 'new form'), ('recMs', 'record')) if r.get(a)]
KIND = [dict(t='screens', name=a, n=b, of=c) for a, b, c in (('views', sum(r['kind'] == 'view' for r in S), sum(views)), ('pages', sum(r['kind'] == 'page' for r in S), pages), ('new forms', sum(bool(r.get('formMs')) for r in S), 0), ('records', sum(bool(r.get('recMs')) for r in S), 0), ('errors', sum(bool(r.get('bad')) for r in S), 0))]
SLOW = [dict(t='slow', name=b, kind=c, secs=round(a / 1000, 1)) for a, b, c in sorted(times, reverse=True)[:10]]
ERROR = [dict(t='error', name=name(r), kind=r['kind'], what=cut('; '.join(clean(x) for x in [r.get('note'), *(r.get('api') or []), *(r.get('errs') or [])] if x), 400)) for r in S if r.get('bad')]

# ---------- what the user asked for
REQUEST = [dict(x, t='request') for x in js('requests.json') or []]

# ---------- one sentence for every part, then the files
F = list(FLOW.values()); count = {s: sum(f['v'] == s for f in F) for s in STATES}; tested = sum(count.values()); ready = [x['v'] for x in TOPIC if x['v']]
bugs, gaps, fixed = (sum(bool(y) for y in x) for x in zip(*[(x['kind'] == 'bug' and not x['repaired'], x['kind'] == 'gap' and not x['repaired'], x['repaired']) for x in FIND] or [(0, 0, 0)]))
import importlib.util as _iu, os as _os                      # steady/progress.py: the goal of 28 December, flows right in their last two repeats
_sp=_iu.spec_from_file_location('progress',_os.path.join(_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))),'steady','progress.py')); _pm=_iu.module_from_spec(_sp); _sp.loader.exec_module(_pm)
_t=_pm.table(); STEADY=f"{sum(c['steady'] for _,c,_ in _t.values())} of {sum(a for a,_,_ in _t.values())}\xa0flows were right in every step in their last two repeats; the goal is all of them. "
lead = {
    'attention': f"{n(bugs, 'open bug') if bugs else 'No open bug'}, {n(gaps, 'missing thing')}{f', {fixed:,}\u00a0repaired' if fixed else ''}." if FIND else 'No finding yet.',
    'flows': f"{n(len(F), 'flow')} with {n(sum(len(f['steps']) for f in F), 'step')} in {n(len(M), 'module')}.",
    'stable': STEADY + f"{sum(all(eq for *_, eq, _ in H) for H in HIST.values()):,} of {n(len(HIST), 'repeated step')} came out the same every time." if HIST else 'No flow has been repeated yet.',
    'new': f"{len(ready)} of {n(len(TOPIC), 'topic')} {'is' if len(ready) == 1 else 'are'} tested" + (': ' + ', '.join(f'{ready.count(s)}\u00a0{w}' for s, w in zip(STATES, ('satisfied', 'repaired since', 'partly', 'with a bug')) if s in ready) if ready else '') + '.',
    'screens': f"{len(S):,}{f' of {everything:,}' if everything else ''} screens opened, {n(len(ERROR), 'error') if ERROR else 'no error'}.",
    'not-tested': f"{n(len(UNTESTED), 'thing')}, each with its reason."}
_pz = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'PAUSED')
meta = dict(t='meta', at=when(NOW), until=PZT if (PZT := (open(_pz).read().strip() if os.path.exists(_pz) else '')) else 'Tuesday 29 December', paused=os.path.exists(_pz), ended=NOW >= END, all=len(F), tested=tested, begun=sum(bool(f['done']) and not f['v'] for f in F), **count,
            lead=lead, before=when(before['at']) if before else '', now=when(now['at']) if now else '', unread=sorted(set(unread)))
if sum(m[s] for m in MODULE for s in (*STATES, 'wait')) != len(F): sys.exit('The bars do not add up to the number of flows: is a flow id used in two modules? Nothing was written')
data = '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in [meta, *REQUEST, *MODULE, *FIND, *ROUND, *DIFFER, *FAILED.values(), *HEALTH, *TOPIC, *KIND, *SLOW, *ERROR, *UNTESTED, *F]) + '\n]'
page, slot = (HERE / 'index.html').read_text('utf-8'), '<script type="application/json" id="data"></script>'
if page.count(slot) != 1: sys.exit('index.html must hold exactly one empty place for the data: ' + slot)
OUT.mkdir(parents=True, exist_ok=True)
# nothing private in the page: e-mail addresses, phone numbers, share links, company numbers read from prints
import re as _re
_ok = _re.compile(r'@(([\w-]+\.)*example\.(com|org|net|test)|test\.)', _re.I)
data = _re.sub(r'[A-Za-z0-9._%+-]{2,}@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}', lambda m: m[0] if _ok.search(m[0]) else '(e-mail)', data)
data = _re.sub(r'(?<![\d.])\+?60[ -]?\d{1,2}[ -]?\d{3,4}[ -]?\d{4}(?!\d)', lambda m: m[0] if '123456789' in _re.sub(r'\D', '', m[0]) or '2287654' in _re.sub(r'\D', '', m[0]) else '(phone)', data)
data = _re.sub(r'https://[\w./-]*/(public|form|r|share)/[\w/-]{12,}', '(link)', data)
data = _re.sub(r'\b\d{6}-\d{2}-\d{4}\b', '(identity no.)', _re.sub(r'\bIG\d{9,13}\b', '(tax no.)', data))      # numbers of people; those of the company may be public
for file, text in (('data.json', data + '\n'), ('standalone.html', page.replace(slot, slot.replace('></', '>' + data.replace('<', '\\u003c') + '</')))):
    new = OUT / (file + '.new'); new.write_text(text, 'utf-8', 'replace'); os.replace(new, OUT / file)   # never half a file for the one who publishes it
print(f"{meta['at']}: {tested} of {len(F)} flows tested ({', '.join(f'{v} {k}' for k, v in count.items())}), {len(FIND)} findings, {len(ROUND)} rounds with {len(DIFFER)} causes of a difference, {len(S)} screens. {(OUT / 'data.json').stat().st_size / 1e6:.1f} MB in {time.time() - t0:.1f} s")
if unread: print('NOT READ, left out of the page:', ', '.join(sorted(set(unread))))
if strange := sorted({k[0] for k in hist} - set(FLOW)): print('Left out, results of flows that stand in no flow list:', ', '.join(strange))
