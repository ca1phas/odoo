import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
W='6ac5be1dacc2cad9b036c5d4'; G='May this run order it?'; H='How much is made, and for whom?'
f=Flow(W,'E2E-MRP-B5',lane='mrpy',quiet=60)
OUT="ring: txt(input.asked) !== ''"
DOC="again (the time to write there: the workflow starts one minute after it). ES5 only."
try:
    c=f.code(G); assert c.count(OUT)==1 and c.count(DOC)==1
    n=c.replace(OUT,"asked: txt(input.asked), "+OUT).replace(DOC,"again (the time to write there: the workflow starts one minute after it),\n// asked (when it was asked: the next step empties the field, and a later step that reads the field gets nothing). ES5 only.")
    def ch(d): d['code']=n
    f.set(G,ch); f.results(G,{'asked':'2026-12-28 13:00:00','held':'','now':'2026-12-28 13:00:10','me':'x','auto':'Auto','wh':'w'})
    assert f.code(G)==n
    ref='$'+f.id(G)+'-asked$'
    def ch2(d):
        l=[i for i in d['inputDatas'] if i['name']=='asked']; assert len(l)==1 and 'e9d6' in l[0]['value'], l
        l[0]['value']=ref
    f.set(H,ch2)
    d=f.diff(quiet=True); say('changed steps:',list(d)); say(*[k for v in d.values() for k in v if 'code' not in k][:8],sep='\n   ')
    if 'publish' in sys.argv: f.publish([G,H],"the time a rule was asked is handed on by the guard step, because the next step empties the field: a manufacturing order made for a waiting order names it again (Made For, sales order, Source)")
    else: f.drop()
except BaseException as e:
    say('NOT PUBLISHED:',repr(e)[:900]); f.drop()
