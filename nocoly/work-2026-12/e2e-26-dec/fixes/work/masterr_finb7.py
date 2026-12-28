"""E2E-FIN-B7: a statement with nothing late says Overdue RM 0.00 (form and paper); the email does not speak of it"""
import sys, os, subprocess; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from fixlib import *
GO = '--go' in sys.argv
E1 = ("total: sums(total), overdue: sums(over), myr:", "total: sums(total), overdue: sums(over.length || !total.length ? over : [[total[0][0], 0]]), myr:")
E2 = ("late = text(input.overdue);", "late = /[1-9]/.test(text(input.overdue)) ? text(input.overdue) : '';")
def edit(code):
    for a, b in (E1, E2): assert code.count(a) == 1, (a, code.count(a)); code = code.replace(a, b)
    return code
def case(code, inp):
    r = subprocess.run(['node', '-e', 'var input=' + json.dumps(inp) + ';var output;' + code + ';console.log(JSON.stringify(output));'], capture_output=True, text=True); return json.loads(r.stdout) if r.returncode == 0 else r.stderr[:400]
f = Flow('6b2ac606becccd95cfb9e29b', 'E2E-FIN-B7', lane='masterr')
try:
    new = edit(f.code('The words of the email')); mail = dict(mode='mail', company='C', title='Statement of Account', partner='P', message='', total='RM 124.00')
    for o in ('', 'RM 0.00', 'RM 20.00'): say('  mail', repr(o), '->', case(new, dict(mail, overdue=o))['content'].split('\n\n')[1])
    if GO: f.set('The words of the email', lambda d: d.update(code=edit(d['code']))); f.publish(['The words of the email'], 'The email of a statement does not speak of an overdue amount of 0.00')
    else: f.drop()
except BaseException:
    if os.path.exists(f'{FIX}/locks/{f.wid}'): f.drop()
    raise
g = Flow('6b2ac635ffa867db919931ed', 'E2E-FIN-B7', lane='masterr')
try:
    step = g.d('What the statement says'); names = [i['name'] for i in step['inputDatas']]; say('  inputs', names); new = edit(g.code('What the statement says'))
    if GO: g.set('What the statement says', lambda d: d.update(code=edit(d['code']))); g.publish(['What the statement says'], 'A statement with nothing late says Overdue RM 0.00 instead of nothing')
    else: g.drop()
except BaseException:
    if os.path.exists(f'{FIX}/locks/{g.wid}'): g.drop()
    raise
