"""Makes the pages of nocoly/inventory-vs-odoo19/ from the files beside this script. Reads and writes nothing in EMS.

    python3 nocoly/inventory-vs-odoo19/source/build.py          writes the pages and prints the counts
    python3 nocoly/inventory-vs-odoo19/source/build.py check    checks tables, links, anchors, counts and private words

Never edit the pages themselves: they are written again. Edit these files, then run both commands:

    items.jsonl       one line for each item of Odoo: no, kind, key, label, src (place in Odoo's source), result, ems (place in EMS),
                      note (what is different), topic, evidence. The number stays with the item for good.
                      result: S same, D different, N missing, O in another module, - technical and not counted
                      evidence: S-<n> tests.jsonl, A-<n> api-tests.jsonl, UF:<job>.<step> artifacts/ems-user-flow-test/data.json,
                      N<nn> build/rules-scan-2026-12-24.json, setting = read in the settings of the app,
                      run = seen in the run history of its workflow (the note says when and what). A field, a button or a screen counts as tested when a
                      test used it; a refusal, a filter or something that happens by itself only when somebody made it happen
    topics.txt        every D and N belongs to a topic: importance, do or not, part, reason
    tests.jsonl       the tests on the screen (append new ones, with the next number)
    api-tests.jsonl   the tests through the API that are named as evidence
    text/*.md         the texts written by hand; {{NAME}} is filled with a count or a table

When something is repaired: set result to S, write the new place into ems, empty note and topic, name the new test in evidence."""
import collections, csv, io, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); OUT = os.path.dirname(HERE)
def lines(name): return [json.loads(l) for l in open(HERE + '/' + name, encoding='utf-8') if l.strip()]
O = lines('items.jsonl'); REG = lines('tests.jsonl'); API = {r['n']: r for r in lines('api-tests.jsonl')}
T = collections.OrderedDict()
for l in open(HERE + '/topics.txt', encoding='utf-8'):
    if l.strip() and not l.startswith('#'): p = l.rstrip('\n').split('|'); T[p[0]] = dict(zip(('key', 'title', 'imp', 'do', 'part', 'why', 'note'), p))
AREA = collections.OrderedDict([
    ('A', ('menus-and-settings', 'Menus and settings')), ('B', ('operation-types', 'Operation types and overview')), ('C', ('transfers', 'Transfers, operations, lines and returns')),
    ('D', ('batches-and-waves', 'Batches, waves and dispatch')), ('E', ('stock-and-counts', 'Stock, counts, scrap, relocation and history')), ('F', ('products-and-forecast', 'Products, Replenish and forecast')),
    ('G', ('lots-and-expiry', 'Lots, serial numbers and expiry')), ('H', ('places-and-packages', 'Warehouses, locations, putaway, storage and packages')), ('I', ('routes-and-replenishment', 'Routes, rules, replenishment and dropship')),
    ('J', ('delivery-methods', 'Delivery methods and shipping')), ('K', ('valuation', 'Valuation and landed costs')), ('L', ('sales-and-purchase', 'What Inventory adds to Sales, Purchase, Contacts and Companies')),
    ('M', ('barcode-patterns', 'Barcode patterns and GS1')), ('N', ('prints-and-rights', 'Prints, automatic actions, messages and rights')), ('P', ('paid-parts', 'Paid parts of Odoo: Barcode, Quality, couriers and others'))])
KIND = collections.OrderedDict([('menu', 'Menus'), ('setting', 'Settings'), ('group', 'Rights and functions that are switched on'), ('rule', 'Record rules'), ('view', 'Screens'), ('client', 'Pages'), ('button', 'Buttons'), ('server', 'Actions'),
    ('filter', 'Filters'), ('groupby', 'Groups'), ('field', 'Fields'), ('auto', 'What happens by itself'), ('limit', 'Refusals and warnings'), ('report', 'Prints'), ('mail', 'E-mails'), ('cron', 'Timed actions'), ('dash', 'Free dashboard'), ('paid', 'Paid parts')])
WORD = {'S': 'Same', 'D': 'Different', 'N': 'Missing', 'O': 'Other module', '-': 'Technical'}
IMP = {'1': 'Importance 1: quantities, dates or documents, or a daily job that cannot be done', '2': 'Importance 2: the work takes longer, or information is missing', '3': 'Importance 3: comfort', '4': 'No need: leave as it is'}
RES = {'ok': 'right', 'note': 'right, with a remark', 'bug': 'was wrong, repaired later or written down'}
WHO = [('cas', 'Not there, or not compared: Invoicing and valuation, Products, Sales, Contacts (Casimir)'), ('hong', 'Not there: Purchase, Manufacturing, Maintenance (hong (Travis))'), ('nobody', 'Not there: the web shop, which EMS does not have')]
HONG = {'purchasesuggest', 'equipment', 'grouprfq', 'agreements', 'mrpscan', 'rfqdate', 'quality', 'forecastreport'}      # topics of result O that are for Purchase, Manufacturing or Maintenance

def esc(s): return re.sub(r'\s+', ' ', str(s)).replace('\\', '\\\\').replace('|', '\\|').replace('*', '\\*').replace('<', '&lt;').replace('[', '\\[').replace('`', "'").strip()
def cut(s, n): s = re.sub(r'\s+', ' ', str(s)).strip(); return s if len(s) <= n else s[:n].rsplit(' ', 1)[0] + ' …'
def num(x): return '{:,}'.format(x)
def fname(a): return '%s-%s.md' % (a.lower(), AREA[a][0])
def link(r): return '[%s](%s#%s)' % (r['no'], fname(r['no'][0]), r['no'].lower())
def table(h, rows): return '| ' + ' | '.join(h) + ' |\n|' + '---|' * len(h) + '\n' + ''.join('| ' + ' | '.join(str(c or ' ') for c in x) + ' |\n' for x in rows)
def cnt(l): return collections.Counter(r['result'] for r in l)
def line(l): c = cnt(l); return [num(c[v]) for v in 'SDNO-'] + [num(len(l))]
def what(r):
    k, lab, key = r['kind'], r['label'].strip(), r['key'].replace('`', "'")
    if k in ('auto', 'paid', 'dash'): return esc(r['key'].split(' @ ')[0])
    if k == 'limit': return esc(cut(lab, 190))
    if not lab or lab == r['key'].split('.')[-1]: return '`%s`' % key.replace('|', '\\|')
    return '%s `%s`' % (esc(cut(lab, 150)), key.replace('|', '\\|'))
def srcs(r):
    o = []
    for s in r['src'][:2]:
        if s.startswith('http'): o.append('[documentation](%s)' % s); continue
        f, n = re.match(r'^([\w./-]+?)(?::(\d+))?(?:\s|$)', s).groups()
        o.append('[%s%s](../../addons/%s%s)' % (f.split('/')[-1], ':' + n if n else '', f, '#L' + n if n else ''))
    return ' · '.join(o + (['and %d more' % (len(r['src']) - 2)] if len(r['src']) > 2 else []))
def evid(r):
    if r['result'] not in 'SD': return ''
    o = []
    for e in r['evidence']:
        if re.match(r'^[SA]-\d+$', e): o.append('[%s](tests.md#%s)' % (e, e.lower()))
        elif re.match(r'^(UF:.+|N\d+)$', e): o.append(e)
        elif e == 'setting': o.append('read in the settings')
        elif e == 'run': o.append('seen in the run history')
        else: sys.exit('evidence? %r in %s' % (e, r['no']))
    return ' '.join(o) or ('**not tested**' if r['result'] == 'S' else '')
def note(r): return esc(r['note'] or (T[r['topic']]['note'] if r['result'] in 'DN' and r['topic'] in T else ''))
def shown(r):          # what kind of evidence a "same" has
    for k, m in (('s', 'S-'), ('uf', 'UF:'), ('a', 'A-'), ('n', 'N')):
        if any(e.startswith(m) for e in r['evidence']): return k
    return 'set' if r['evidence'] else 'no'
def rec(t): return {'do': 'Do, %s' % (t['part'] if t['part'] == 'own task' else 'part ' + t['part']), 'wait': 'Do, part %s, after the answer' % t['part'], 'decide': 'Decided: stays different from Odoo', 'study': 'Only find out, part %s' % t['part'], 'later': 'Later, when a customer needs it', 'no': 'Leave as it is'}[t['do']]

def pages():
    F = {}
    def w(name, text): F[name] = text.rstrip('\n') + '\n'
    wrong = [r['no'] for r in O if r['no'][0] not in AREA or r['kind'] not in KIND or r['result'] not in WORD or (r['result'] in 'DN') != bool(r['topic'] in T and r['result'] in 'DN') or (r['result'] in 'DNO' and not note(r))]
    if wrong or len({r['no'] for r in O}) != len(O): sys.exit('items without topic or note, with an unknown value, or with a number twice: %s' % wrong[:20])
    # one page for each area
    for a, (f, title) in AREA.items():
        l = [r for r in O if r['no'][0] == a]; real = [r for r in l if r['result'] != '-']; c = cnt(l)
        t = '# %s. %s\n\n[Back to the overview](README.md). %d items: %d same, %d different, %d missing, %d in another module%s.\n' % (a, title, len(real), c['S'], c['D'], c['N'], c['O'], '; %d technical ones stand at the end and are not counted' % c['-'] if c['-'] else '')
        for k, kt in KIND.items():
            x = [r for r in real if r['kind'] == k]
            if x: t += '\n## %s\n\n' % kt + table(['No.', 'Odoo 19', 'Where in Odoo', 'Result', 'In EMS', 'What is different', 'Evidence'], [['<a id="%s"></a>%s' % (r['no'].lower(), r['no']), what(r), srcs(r), WORD[r['result']], esc(r['ems']), note(r), evid(r)] for r in x])
        x = [r for r in l if r['result'] == '-']
        if x: t += '\n## Technical, not counted\n\n' + table(['No.', 'Odoo 19', 'Where in Odoo', 'Why'], [[r['no'], what(r), srcs(r), note(r)] for r in x])
        w(fname(a), t)
    # missing and different, by topic
    dn = [r for r in O if r['result'] in 'DN']; by = collections.defaultdict(list)
    for r in dn: by[r['topic']].append(r)
    rank = {'do': 0, 'wait': 1, 'study': 2, 'decide': 3, 'later': 4, 'no': 5}
    seq = sorted([t for t in T.values() if by[t['key']]], key=lambda t: (t['imp'], rank[t['do']], t['part'], -len(by[t['key']])))
    t = '# Missing and different, by topic\n\n[Back to the overview](README.md). %d items in %d topics. The recommendations are proposals of the Inventory session, except where it says "decided".\n' % (len(dn), len(seq))
    for i in IMP:
        t += '\n## %s\n' % IMP[i]
        for x in [y for y in seq if y['imp'] == i]:
            l = by[x['key']]; c = cnt(l)
            t += '\n### <a id="%s"></a>%s\n\n%s. %s: %s.%s\n\n' % (x['key'], x['title'], rec(x), '%d item%s' % (len(l), 's' if len(l) > 1 else ''), ', '.join('%d %s' % (c[v], WORD[v].lower()) for v in 'DN' if c[v]), ' ' + x['why'].rstrip('.') + '.' if x['why'] else '')
            t += table(['No.', 'Odoo 19', 'In EMS', 'What is different'], [[link(r), what(r), esc(r['ems']), note(r)] for r in l])
    w('missing-and-different.md', t)
    def ranking(i): return table(['Topic', 'Items', 'Recommendation', 'What and why'], [['[%s](missing-and-different.md#%s)' % (x['title'], x['key']), str(len(by[x['key']])), rec(x), x['why'] or by[x['key']][0]['note'] or x['note']] for x in seq if x['imp'] == i])
    # in another module
    o = [r for r in O if r['result'] == 'O']; there = [r for r in o if re.match(r'There|Cost by hand', r['note'])]; notth = [r for r in o if r not in there]
    def whose(r): return 'nobody' if r['topic'] == 'cod' else 'hong' if r['topic'] in HONG or r['ems'].startswith('Purchase') else 'cas'
    def othertable(x): return table(['No.', 'Odoo 19', 'Where in Odoo', 'Place in EMS', 'State'], [[link(r), what(r), srcs(r), esc(r['ems']), note(r)] for r in x])
    t = '# Parts that belong to another module\n\n[Back to the overview](README.md). %d items. Inventory has not changed anything there. What is missing here is no fault: nobody had written it down until now.\n' % len(o)
    for k, h in WHO: x = [r for r in notth if whose(r) == k]; t += '\n## %s: %d\n\n' % (h, len(x)) + othertable(x) if x else ''
    w('other-modules.md', t + '\n## There (%d)\n\n' % len(there) + othertable(there))
    # same, but not tested
    nt = [r for r in O if r['result'] == 'S' and shown(r) == 'no']
    w('not-tested.md', '# Same as in Odoo, but not tested\n\n[Back to the overview](README.md). %d items. They stand in the app and look like Odoo\'s, but no test shows that they work: nobody ran into the refusal, used the filter, printed the sheet or opened the list in a test. They are part of the acceptance test (part 8).\n\n' % len(nt) + table(['No.', 'Odoo 19', 'In EMS', 'Remark'], [[link(r), what(r), esc(r['ems']), note(r)] for r in nt]))
    # the tests
    cited = sorted({int(e[2:]) for r in O if r['result'] in 'SD' for e in r['evidence'] if re.match(r'^A-\d+$', e)})
    t = text('tests.md').replace('{{NREG}}', str(REG[-1]['n'])) + '\n\n## On the screen\n\n' + table(['No.', 'Day', 'Worksheet', 'What was seen', 'Result'], [['<a id="s-%d"></a>S-%d' % (r['n'], r['n']), r['day'], esc(r['sheet']), esc(r['what']), RES[r['result']]] for r in REG])
    w('tests.md', t + '\n## Through the API\n\n' + table(['No.', 'What was tried', 'Result'], [['<a id="a-%d"></a>A-%d' % (n, n), esc(API[n]['what']), 'right' if API[n]['ok'] else 'not right'] for n in cited]))
    # all items as a table for a spreadsheet
    b = io.StringIO(); c = csv.writer(b, lineterminator='\n'); c.writerow(['No', 'Area', 'Kind', 'Odoo 19', 'Technical name', 'Where in Odoo', 'Result', 'In EMS', 'What is different', 'Topic', 'Recommendation', 'Evidence'])
    plain = lambda s: re.sub(r'\\([|*\[\\])', r'\1', s).replace('&lt;', '<').replace('›', '>')
    for r in O:
        k = T.get(r['topic']) if r['result'] in 'DN' else None
        c.writerow([r['no'], AREA[r['no'][0]][1], KIND[r['kind']], cut(r['label'] or r['key'].split(' @ ')[0], 200), '' if r['kind'] in ('auto', 'paid', 'dash', 'limit') else r['key'], ' ; '.join(r['src'][:2]), WORD[r['result']], plain(r['ems']), plain(note(r)), k['title'] if k else '', rec(k).replace('*', '') if k else '', ' '.join(r['evidence']) if r['result'] in 'SD' else ''])
    w('all-items.csv', b.getvalue())
    # the texts written by hand, with the numbers filled in
    c = cnt(O); q = collections.Counter(shown(r) for r in O if r['result'] == 'S'); pc = collections.Counter((T[r['topic']]['do'], T[r['topic']]['part']) for r in dn)
    def grid(first, rows): return table([first, 'Same', 'Different', 'Missing', 'Other module', 'Technical', 'All'], [[h] + line(l) for h, l in rows] + [['**All**'] + ['**%s**' % x for x in line(O)]])
    V = {'REAL': len(O) - c['-'], 'S': c['S'], 'D': c['D'], 'N': c['N'], 'O': c['O'], 'TECH': c['-'], 'ALL': len(O), 'THERE': len(there), 'NOTTHERE': len(notth), 'E_S': q['s'], 'E_UF': q['uf'], 'E_A': q['a'], 'E_N': q['n'], 'E_SET': q['set'], 'E_NO': q['no'], 'TOPICS': len(seq), 'P_PAGES': len({r['src'][0] for r in O if r['kind'] == 'paid'}),
         'BYAREA': grid('Area', [('[%s. %s](%s)' % (a, AREA[a][1], fname(a)), [r for r in O if r['no'][0] == a]) for a in AREA]), 'BYKIND': grid('Kind', [(kt, [r for r in O if r['kind'] == k]) for k, kt in KIND.items()]),
         'P3A': pc['do', '3A'], 'P3B': pc['do', '3B'], 'P4': pc['do', '4'], 'P5': pc['do', '5'], 'P6': pc['do', '6'], 'P7': pc['do', '7'], 'PWAIT': pc['wait', '3A'], 'PWAITB': pc['wait', '3B'], 'PSTUDY': pc['study', '5'], 'PDEC': pc['decide', ''], 'PLATER': pc['later', ''], 'PNO': pc['no', ''], 'POWN': pc['do', 'own task']}
    for i in IMP: V['RANK' + i] = ranking(i); V['I' + i] = sum(len(by[x['key']]) for x in seq if x['imp'] == i)
    for f in ('README.md', 'new-company.md', 'found-by-name.md'):
        w(f, re.sub(r'\{\{(\w+)\}\}', lambda m: (num(V[m.group(1)]) if isinstance(V[m.group(1)], int) else V[m.group(1)]).rstrip('\n'), text(f)))
    if sum(pc.values()) != len(dn): sys.exit('the parts do not add up')
    print('%d items:' % len(O), ', '.join('%s %d' % (WORD[v], c[v]) for v in 'SDNO-'), '| same, not tested', len(nt)); print('by part:', ', '.join('%s %d' % (' '.join(k).strip(), n) for k, n in sorted(pc.items())))
    return F
def text(f): return open(HERE + '/text/' + f, encoding='utf-8').read().rstrip('\n')

def check(F):
    bad = [(f, 'is not what the files here make; run build.py') for f, t in F.items() if not os.path.exists(OUT + '/' + f) or open(OUT + '/' + f, encoding='utf-8', newline='').read().replace('\r\n', '\n') != t]
    root = os.path.dirname(os.path.dirname(OUT)); git = lambda *a: subprocess.run(['git', '-C', root] + list(a), capture_output=True).stdout
    slug = lambda h: re.sub(r'[^\w\- ]', '', re.sub(r'[*`]', '', re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', re.sub(r'<[^>]+>', '', h))).strip().lower()).replace(' ', '-')
    anchor = {f: set(re.findall(r'<a id="([^"]+)"', t)) | {slug(h) for h in re.findall(r'^#+ (.*)$', t, re.M)} for f, t in F.items() if f.endswith('.md')}; far = collections.Counter(); links = 0
    for f in anchor:
        cols = None; ids = collections.Counter(re.findall(r'<a id="([^"]+)"', F[f])); bad += [(f, 'anchor twice', k) for k, n in ids.items() if n > 1]
        for i, l in enumerate(F[f].split('\n'), 1):
            n = len(re.findall(r'(?<!\\)\|', l)) if l.startswith('|') else None
            if n and cols and n != cols: bad.append((f, i, 'columns', n, 'instead of', cols))
            cols = (cols or n) if n else None
            for u in re.findall(r'\]\(([^)\s]+)\)', l):
                links += 1; p, _, a = u.partition('#')
                if u.startswith('http'): continue
                if p.startswith('../../addons/'): far[p[6:]] = max(far[p[6:]], int(a[1:] or 1) if a else 1)
                elif p == '' or p in F: bad += [(f, i, 'no anchor', u)] if a and a not in anchor.get(p or f, ()) else []
                elif not os.path.exists(OUT + '/' + p): bad.append((f, i, 'no such file', p))
    # the Odoo files are looked up in Git, because addons/ is not in every working copy; one call for all of them
    out = subprocess.run(['git', '-C', root, 'cat-file', '--batch'], input=''.join('HEAD:%s\n' % q for q in far).encode(), capture_output=True).stdout; at = 0
    for q, n in far.items():
        end = out.index(b'\n', at); head = out[at:end].split()
        if head[-1] == b'missing': bad.append((q, 'no such file in Odoo')); at = end + 1; continue
        size = int(head[2]); have = out[end + 1:end + 1 + size].count(b'\n') + 1; at = end + 2 + size
        if n > have: bad.append((q, 'line %d of %d' % (n, have)))
    src = {'source/' + f: open(HERE + '/' + f, encoding='utf-8').read() for f in ('items.jsonl', 'tests.jsonl', 'api-tests.jsonl', 'topics.txt')}
    for f, t in list(F.items()) + list(src.items()): bad += [(f, 'word', x) for x in re.findall(r'[\u4e00-\u9fff]+|\b[\w.]+@[\w.]+\.\w+|(?i:appkey|password|token)|\{\{\w+\}\}', t)]
    print('%d links, %d Odoo files, problems: %d' % (links, len(far), len(bad))); [print('  ', *b) for b in bad[:40]]; return bool(bad)

if __name__ == '__main__':
    F = pages()
    if sys.argv[1:] == ['check']: sys.exit(check(F))
    for f, t in F.items(): open(OUT + '/' + f, 'w', encoding='utf-8', newline='\n').write(t)
    print('%d pages written' % len(F))
