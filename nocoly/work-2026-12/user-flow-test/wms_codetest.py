from fixlib import *
from fixlib import _fn
def codetest(f, nid, vals):
    """run a code step once so that its outputs exist, then put its own settings back"""
    d=f.d(nid); r=_fn.test_code(s,f.wid,nid,f.code(nid),[{'name':k,'value':v} for k,v in vals.items()],action_id=d.get('actionId') or '102')
    r=r.get('data',r) if isinstance(r,dict) else r; print('codetest', str(r)[:300])
    f.set(nid, lambda x: x.update(inputDatas=d['inputDatas']))
    print('outputs', [c['controlId'] for c in (f.det[f.id(nid)].get('controls') or [])], json.dumps(f.det[f.id(nid)].get('inputDatas'))[:300])
def resume(pkl, wid, finding):
    import pickle
    st=pickle.load(open(pkl,'rb')); f=Flow.__new__(Flow); f.wid=wid; f.finding=finding; f.lane='wms'; f.info=st['info']; f.before=st['before']; f.backup=st['backup']; f.added=st['added']; f.replaced=set(); f._read(); return f
