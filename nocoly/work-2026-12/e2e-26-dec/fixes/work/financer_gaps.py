"""button workflows without the guard, and what they make (also in their sub-processes); from the dump of 26 Dec 19:00"""
import json,glob,collections,sys
R='/tmp/claude-0/s/540252497051/scratchpad/uft/'
W={w['id']:w for w in json.load(open(R+'snap/wfindex.json'))}; menu={r['id']:r['name'] for r in json.load(open(R+'snap/menu.json'))}
D={}
for f in glob.glob(R+'health/wfd/*.json'):
    d=json.load(open(f)); D[d['id']]=d
def makes(wid,seen=()):
    """worksheets in which records are added, updated in bulk"""
    out=collections.Counter()
    if wid not in D or wid in seen: return out
    d=D[wid]
    for i,n in d['nodes'].items():
        x=d['det'].get(i) or {}; t=n.get('typeId')
        if t==6 and str(n.get('actionId'))=='1': out['+'+menu.get(x.get('appId'),str(x.get('appId'))[:8])]+=1
        elif t==13 and str(n.get('actionId')) in ('411','412','413'): out['many:'+menu.get(x.get('appId'),'?')]+=1
        elif t==16 and x.get('subProcessId'): out+=makes(x['subProcessId'],seen+(wid,))
    return out
if __name__=='__main__':
    rows=[]
    for i,d in D.items():
        st=d['nodes'].get(d['start']) or {}; x=d['det'].get(d['start']) or {}
        trig=x.get('triggerId'); 
        w=W.get(i,{})
        if w.get('kind')!='button' and not x.get('triggerName'): continue
        names=[n.get('name') for n in d['nodes'].values()]
        if 'Is it a second click?' in names: continue
        m=makes(i); add={k:v for k,v in m.items() if k.startswith('+')}
        rows.append((w.get('ws') or menu.get(x.get('appId')) or '?',d['name'],i,x.get('triggerName'),w.get('on'),w.get('owner'),len(d['nodes']),dict(m)))
    rows.sort(key=lambda r:(r[0],r[1]))
    print(len(rows),'button workflows without guard;',sum(1 for r in rows if any(k.startswith('+') for k in r[7])),'add records')
    for r in rows:
        a=[k for k in r[7] if k.startswith('+')]
        if a or '--all' in sys.argv: print(f"{r[0]} › {r[1]} [{r[3]}] {r[2]} {'on' if r[4] else 'OFF?'} {str(r[5])[:9]} {r[6]} | {' '.join(a)[:230]}")
