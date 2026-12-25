"""read-only: tree, codes and writes of workflows"""
import sys,json; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn
class RO(Flow):
    def __init__(self,wid): self.wid=wid; self.info=wf_info(wid); self._read()
def dump(i,codes=True):
    f=RO(i); print('==========',i,f.info['name'],f.info['status'],f.info['last'],f.info['by']); f.show()
    for r in f.rows:
        d=f.det[r['id']]
        if codes and d.get('code'): print('--- code',r['name']); print(f.code(r['id'])); print([(x['name'],x['value']) for x in d.get('inputDatas') or []])
        fl=[(x['fieldId'],x.get('fieldValue'),x.get('fieldValueId'),x.get('nodeName')) for x in d.get('fields') or [] if isinstance(x,dict) and (x.get('fieldValue') or x.get('fieldValueId'))]
        if fl: print('--- write',r['name'],fl)
    return f
if __name__=='__main__':
    for i in sys.argv[1:]: dump(i)
