import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_lib import *; from fy_lib import _B
SC=ws_id('Scrap'); MV='6ac3228d6f62fbbb4fe6e613'; SML='6ac323960e590eb436fe2dd9'; J=json.load(open(f'{FIX}/work/fy/box.json')); MUG='ac6f3d79-ec8d-4e04-a31d-032bcdb393d2'
m=one(MV,linked(MV,'Transfer','afe4564a-a154-4fae-b352-cb5676ad72a6')[0]['rowid']); UNIT=sids(MV,'Unit',m)[0]; L=rows(SC,[],1,[{'controlId':'ctime','datatype':16,'isAsc':False}]); lost=sids(SC,'Scrap Location',one(SC,L[0]['rowid']))[0]
try: btn(SC,'?')
except KeyError: pass
name=['Confirm']
x=add(SC,{'Product':MUG,'Quantity':'1','Unit':UNIT,'Source Location':J['p1'],'Scrap Location':lost}); time.sleep(6); press(SC,name[0],x); t0=time.time(); seen=None
while time.time()-t0<60:
    y=one(SC,x); mv=sids(SC,'Stock Move',y); l=linked(SML,'Stock Move',mv[0]) if mv else []
    if l and seen is None: seen=(round(time.time()-t0,1),val(SML,'Date',l[0]))
    if val(SC,'Status',y)=='Done' and l: break
    time.sleep(.5)
print(hms(),val(SC,'Status',y),val(SC,'Validation Message',y),'line first seen (s, Date):',seen,[(val(SML,'Quantity',q),val(SML,'Date',q),val(SML,'Status',q),repr(val(SML,'Description',q))) for q in l],x)
