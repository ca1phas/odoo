import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
W='6b2b76e4f628c04aa346711e'
f=Flow(W,'E2E-MRP-B6',lane='mrpy')
OLD="for (var i = 0; i < 10; i++) output['b' + (i + 1)] = todo[i] || '';"
NEW="for (var i = 0; i < 10; i++) output['b' + (i + 1)] = todo[i] || '-';  // never empty: an empty value in a search also finds every line that has no bill"
c=f.code('Which bills are read now?')
assert c.count(OLD)==1, c.count(OLD)
def ch(d): d['code']=c.replace(OLD,NEW)
try:
    f.set('Which bills are read now?',ch)
    got=f.code('Which bills are read now?'); assert got==c.replace(OLD,NEW), 'code read back differs'
    f.diff()
    if 'publish' in sys.argv: f.publish(['Which bills are read now?'],"the unused places of the ten bills hold '-' and no longer an empty text, so the searches do not find lines without a bill any more")
    else: f.drop()
except Exception as e:
    say('NOT PUBLISHED:',repr(e)[:900]); f.drop()
