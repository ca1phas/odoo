import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn
import inspect
def codetest(f,step,samples):
    """run a code step once with sample values so that its outputs are known (no records are touched)"""
    nid=f.id(step); d=f.det[nid]; ins=[{**x,'value':str(samples.get(x['name'],''))} for x in d['inputDatas']]
    r=_fn.test_code(s,f.wid,nid,f.code(nid),ins,action_id='102')
    print('codetest',json.dumps(r,ensure_ascii=False)[:700]); return r
