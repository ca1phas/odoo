"""Copies the live till's names, sums and helpers as they are into plugin_work/src/till. Only `export` is put in front."""
import re
S = '/tmp/claude-0/s/904649822862/scratchpad/plugin_work/'
live = open(S + '_till_live.js', encoding='utf-8').read().split('\n')
def at(start, after=0):
    hits = [i for i, l in enumerate(live) if l.startswith(start) and i >= after]
    assert hits, start
    return hits[0]
def out(name, head, text):
    open(S + 'src/till/' + name, 'w', encoding='utf-8').write(head + text.rstrip('\n') + '\n')
import os; os.makedirs(S + 'src/till', exist_ok=True)
FROM = "// Copied as it is from the shop's real till: the script in the field \"Terminal Cashier Screen\" of POS System (25 December 2026).\n// Change it there first, then copy it here again.\n"
# names: W, F and K with their comments, two spaces less at the front
a, b = at('  const W = {'), at('  // buttons pressed from here')
names = '\n'.join(l[2:] if l.startswith('  ') else l for l in live[a:b])
names = re.sub(r'^const (W|F|K) = \{', r'export const \1 = {', names, flags=re.M)
out('names.js', '// Every worksheet (W), field (F) and option (K) the register touches.\n' + FROM, names)
exp = lambda t: re.sub(r'^(async )?function ', lambda m: 'export ' + m.group(0), t, flags=re.M)
# sums: from R to priceOf
a, b = at('// ── money'), at("// Small helpers of the till's scripts")
out('sums.js', "// The till's sums: taxes, prices, cash rounding and totals. Plain functions without a worksheet, a field or a screen in them.\n" + FROM + '\n', exp('\n'.join(live[a:b])))
# helpers: from json to waitFor, without the two for pictures and phone numbers
a, b = at('function json('), at("// The till's sales report")
h = [l for l in live[a:b] if not l.startswith('function picture(')]
i = next(k for k, l in enumerate(h) if l.startswith('// a phone as contacts keep it')); j = next(k for k in range(i, len(h)) if h[k] == '}')
del h[i:j + 1]
out('basics.js', '// Small helpers: what a record\'s values hold, dates, waiting.\n' + FROM + '\n', exp('\n'.join(h)))
