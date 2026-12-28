import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
for P in ('6afc10386e43cc3f393393a0','6afc10396e43cc3f393393a4'):
    p=load(P); print('##',P,'version',p['version'],'adjust',p.get('adjustScreen'),'config',json.dumps(p.get('config'))[:200])
    for c in p['components']: print('  ',c['type'],c.get('name') or '',(c.get('web') or {}).get('title') or '',{k:c['web']['layout'][k] for k in 'xywh'},'mobile',json.dumps(((c.get('mobile') or {}).get('layout')))[:70],str(c.get('value'))[:160].replace('\n',' '),(c.get('viewId') or ''),json.dumps(c.get('config'))[:160] if c['type'] in(1,5) else '')
v=json.load(open('verdicts/wms.json'))
def walk(o):
    if isinstance(o,dict):
        if o.get('id')=='E2E-WMS-B13': print({k:str(x)[:330] for k,x in o.items() if k in('happens','should','cause','effect','repeat')})
        for x in o.values(): walk(x)
    elif isinstance(o,list):
        for x in o: walk(x)
walk(v)
