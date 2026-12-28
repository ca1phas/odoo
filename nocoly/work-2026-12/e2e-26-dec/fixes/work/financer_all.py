"""the guard for many buttons, one after the other:  python3 fixes/work/financer_all.py <list.json> [only these last-6, comma]    list: [[id, words, limit ms, finding], …]; what is published is written to fixes/work/financer_done.json"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
import financer_guard as g
from financer_guard import *
import fixlib
from fixlib import _fn, _clean
DONE=f'{FIX}/work/financer_done.json'
class Fast(Flow):
    """reads the settings of a step once while steps are added; everything anew for the comparison"""
    whole=True
    def _read(self):
        if self.whole or not getattr(self,'det',None): return Flow._read(self)
        self.raw=_fn.get_nodes(s,self.wid); rows=[r for r in _fn.summarize_flow_nodes(self.raw,self.wid)['nodes'] if not r.get('detached')]; self.rows=rows; self.nodes={r['id']:r for r in rows}
        for r in rows:
            if r['id'] not in self.det: d=_fn.get_node_detail(s,self.wid,r['id'],r['type']); self.det[r['id']]=_clean(d.get('data',d) if isinstance(d,dict) else {})
    def diff(self,quiet=False):
        self.whole=True
        try: return Flow.diff(self,quiet)
        finally: self.whole=False
def one(wid,words,limit,finding):
    base=g.SECOND
    try:
        f=Fast(wid,finding,lane='financer'); f.whole=False
    except Exception as e: return 'LEFT: '+(str(e) or repr(e))[:300]
    try:
        g.SECOND=base.replace('<=5000',f'<={limit}'); may=guard(f,words); v=f.publish(may,f'A second press on the same record within {limit//1000} seconds is dropped'); ok,o,i,pre,n=live2(wid,limit)
        return dict(name=i['name'],before=f.info['version'],after=v,read_back=ok,detail='' if ok else o,words=words,limit=limit,steps=n,at=stamp())
    except BaseException as e:
        t=(str(e) or repr(e))[:500]
        try: f.drop()
        except Exception as x: t+=f' | and not thrown away: {x}'
        return 'STOPPED: '+t
    finally: g.SECOND=base
def live2(wid,limit):
    ok,o,i,pre,n=live(wid)
    if limit!=5000:
        v=i['version']; r=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,v),v)['nodes'] if r['name']==SEC][0]; c=det(v,r['id'],CODE)['code']
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        o['limit']=f'<={limit}' in c; ok=all(o.values())
    return ok,o,i,pre,n
if __name__=='__main__':
    L=json.load(open(sys.argv[1])); only=sys.argv[2].split(',') if len(sys.argv)>2 else None; D=json.load(open(DONE)) if os.path.exists(DONE) else {}
    for wid,words,limit,finding in L:
        if only and wid[-6:] not in only or wid in D and isinstance(D[wid],dict): continue
        t=time.time(); r=one(wid,words,limit,finding); D[wid]=r; json.dump(D,open(DONE,'w'),ensure_ascii=False,indent=1); say(f'##{wid[-6:]}',words,'|',r if isinstance(r,str) else f"{r['name']}: published {r['after']}, read back {r['read_back']} {r['detail']}, {r['steps']} steps",f'| {time.time()-t:.0f} s')
    say('## end')
