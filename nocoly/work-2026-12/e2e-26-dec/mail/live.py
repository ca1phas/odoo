# read only: the live settings of every e-mail workflow -> mail/live/<id>.json
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import flow_node as _fn
import concurrent.futures as cf, time, base64
U='/tmp/claude-0/s/540252497051/scratchpad/uft'
d=json.load(open(f'{U}/health/maildetails.json')); W={}
for x in d:
    if x['on'] and not x['name'].startswith('ZZ') and x['wf']!='6ab0aac1789584ded3230fe1': W.setdefault(x['wf'],[]).append(x)
def read(w):
    raw=_fn.get_nodes(s,w); rows=[r for r in _fn.summarize_flow_nodes(raw,w)['nodes'] if not r.get('detached')]; det={}
    for r in rows:
        for k in range(4):
            try: g=_fn.get_node_detail(s,w,r['id'],r['type']); det[r['id']]=g.get('data',g) if isinstance(g,dict) else g; break
            except Exception as e: err=e; time.sleep(.6*(k+1))
        else: raise Stop(f'{w} {r["name"]}: {err}')
    json.dump(dict(info=wf_info(w),rows=rows,det=det),open(f'{U}/mail/live/{w}.json','w'),ensure_ascii=False); return w
if __name__=='__main__':
    import mails; [read(m['wf']) for m in mails.M.values() if m['wf'] not in W and m['wf']!='6ab0aac1789584ded3230fe1']      # made after that list: mails.M
    with cf.ThreadPoolExecutor(5) as ex: list(ex.map(read,W))
    old={(x['wf'],k['node']):k['code'] for x in json.load(open(f'{U}/health/mailcodes.json')) for k in x['codes']}
    for w,xs in W.items():
        L=json.load(open(f'{U}/mail/live/{w}.json')); i=L['info']
        print('##',i['name'],w,'on' if i['on'] else 'OFF','status',i['status'],'last',i['last'],i['by'],len(L['rows']),'steps')
        for x in xs:
            if x['node'] not in L['det']: print('   GONE',x['step']); continue
            a={f['fieldId']:f.get('fieldValue') for f in x['detail']['fields']}; b={f['fieldId']:f.get('fieldValue') for f in L['det'][x['node']]['fields']}
            for k in b:
                if a.get(k)!=b[k]: print('   CHANGED since the scan:',x['step'],k,str(a.get(k))[:80],'->',str(b[k])[:80])
        for n,dd in L['det'].items():
            if (w,n) in old:
                c=dd.get('code') or ''
                try: c=base64.b64decode(c).decode()
                except Exception: pass
                if c!=old[w,n]: print('   CODE CHANGED since the scan:',dd.get('name'),len(old[w,n]),'->',len(c))
