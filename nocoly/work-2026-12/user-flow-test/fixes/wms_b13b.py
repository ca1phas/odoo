from fixlib import *
f=Flow('6b2e33d6becccd95cfcc797b','MRP-B13','wms')
try:
    def ch(d): d['triggerId']='2'
    f.set('A bill of materials is changed', ch)
    f.diff()
    f.publish(['A bill of materials is changed'],'a new kit bill is counted at once too, not only a changed one')
except BaseException as e:
    print('ERR',repr(e)[:600]); f.drop()
