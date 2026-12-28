"""E2E-FIN-B5: a write-off typed with the minus of its transaction is refused with a reason, before anything is booked"""
import sys, os, subprocess; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
GO = '--go' in sys.argv
A = "var after = R(sbal + used);"
NEW = """if (!err && used * s < 0) err = 'These lines would leave ' + money(Math.abs(rem)) + ' open, more than the ' + money(Math.abs(left)) + ' that is open now. Type a write-off without a minus when it goes the same way as the transaction. With a minus it counts the other way: then add the invoice, bill or payment it belongs to as well.';
"""
B = "  if (double) return {go: '0', note: double};"
NEWB = """  if (n && rest > total) return on(input.alone) ? {go: '1', note: ''} : {go: '0', note: 'a write-off with a minus leaves more open, type it without the minus'};
"""
def edit(old, new):
    def ch(d):
        assert d['code'].count(old) == 1, d['code'].count(old); d['code'] = d['code'].replace(old, new + old)
    return ch
def case(code, inp):
    js = 'var input=' + json.dumps(inp) + ';var output;' + code + ';console.log(JSON.stringify(output));'
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True); return json.loads(r.stdout) if r.returncode == 0 else r.stderr[:300]
f = Flow('6b20d6d9663670b2ce527c24', 'E2E-FIN-B5', lane='masterr')
try:
    code = f.code('Plan the reconciliation'); assert code.count(A) == 1; code = code.replace(A, NEW + A)
    base = dict(noacc=[], msg='', label=['Cash count'], tlabel='x', sid='11111111-1111-1111-1111-111111111111')
    U = ['aaaaaaaa-1111-1111-1111-111111111111', 'bbbbbbbb-1111-1111-1111-111111111111']
    def t(T, lines):       # lines: (kind, amt, obal)
        return dict(base, id=U[:len(lines)], kind=[l[0] for l in lines], amt=[str(l[1]) for l in lines], obal=[str(l[2]) for l in lines], label=['line'] * len(lines), T=str(T), sdeb=str(-T if T < 0 else 0), scred=str(T if T > 0 else 0))
    for name, T, l in [('minus on money out', -0.1, [('Write-off', -0.1, 0)]), ('no minus', -0.1, [('Write-off', 0.1, 0)]), ('empty', -0.1, [('Write-off', '', 0)]), ('minus on money in', 95, [('Write-off', -5, 0)]),
                       ('invoice 100 less charge 5', 95, [('Document', 100, 100), ('Write-off', -5, 0)]), ('bill 100 less discount 5', -95, [('Document', 100, -100), ('Write-off', -5, 0)]), ('part', 95, [('Document', 40, 40)]), ('too much', 95, [('Write-off', 96, 0)])]:
        o = case(code, t(T, l)); say(f'  {name}:', o if isinstance(o, str) else (o['err'] or 'booked, rest ' + o['resid'] + ' rec ' + o['rec']))
    if not GO: f.drop()
    else:
        f.set('Plan the reconciliation', edit(A, NEW)); f.publish(['Plan the reconciliation'], 'A write-off typed with the minus of its transaction is refused with a reason before anything is booked')
except BaseException:
    if os.path.exists(f'{FIX}/locks/{f.wid}'): f.drop()
    raise
g = Flow('6b2b269fbecccd95cff55839', 'E2E-FIN-B5', lane='masterr')
try:
    code = g.code('Do its lines cover it'); assert code.count(B) == 1; code = code.replace(B, NEWB + B)
    for name, alone, amount, typed in [('one of two, minus', '', -0.1, '-0.1'), ('alone, minus', '1', -0.1, '-0.1'), ('one of two, right', '', -0.1, '0.1'), ('one of two, empty', '', -0.1, ''), ('one of two, too little', '', 95, '5')]:
        o = case(code, dict(mode='covered', amount=str(amount), left='', has='0', rec='0', entry='x', kind=['Write-off'], typed=[typed], open=['0'], msg=[''], name=['Cash count'], reads=['Write-off||'], alone=alone)); say(f'  {name}:', o)
    if not GO: g.drop()
    else:
        g.set('Do its lines cover it', edit(B, NEWB)); g.publish(['Do its lines cover it'], 'In a selection a write-off with a wrong minus is left alone and the message says why')
except BaseException:
    if os.path.exists(f'{FIX}/locks/{g.wid}'): g.drop()
    raise
