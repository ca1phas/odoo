# pub_code.py <finding> <new code file> <live code file it was made from> <what>
from fixlib import *
f=Flow('6b152b6c406cffbe8acf6637',sys.argv[1],lane='finance'); st='Work out the journal items'
try:
    assert f.code(st)==open(sys.argv[3],encoding='utf-8').read(),'the live code changed since it was read'
    new=open(sys.argv[2],encoding='utf-8').read()
    def ch(d): d['code']=new
    f.set(st,ch); assert f.code(st)==new,'not stored as sent'
    f.publish([st],sys.argv[4])
except BaseException as e: print('ERR',repr(e)[:400]); f.drop()
