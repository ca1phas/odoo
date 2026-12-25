#!/usr/bin/env python3
"""Read-only: components of a page and what each chart counts. dash.py <page id>"""
import sys,json
from hap_cli.core.session import Session
from hap_cli.core import page, chart
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/work-sales/cfg.py').read().split("if __name")[0])
s=Session.load('nocoly')
import inspect
p=sys.argv[1]
fn=[n for n,f in inspect.getmembers(page, inspect.isfunction)]
g=page.get_page(s,p) if 'get_page' in fn else None
if g is None: print(fn); sys.exit()
g=g.get('data',g) if isinstance(g,dict) else g
for c in g.get('components') or []:
    t=c.get('type'); val=c.get("value")
    nm=c.get('name') or (c.get('web') or {}).get('title') or ''
    line=f"type {t} value {str(val)[:60]} {nm} {json.dumps((c.get('config') or {}),ensure_ascii=False)[:160]}"
    print('-',line)
    if t in(1,'1','analysis'):
        try:
            r=chart.get_chart(s,val); r=r.get('data',r)
            f=r.get('filter') or {}
            print('    ',r.get('name'),'|',r.get('reportType'),'| app',WSN.get(r.get('appId'),r.get('appId')),'| desc',(r.get('desc') or '')[:200])
            print('      y',[ (NAMES.get(y.get('controlId'),y.get('controlName')),y.get('normType')) for y in r.get('yaxisList') or []],'x',NAMES.get((r.get('xaxes') or {}).get('controlId'),(r.get('xaxes') or {}).get('controlName')),(r.get('xaxes') or {}).get('particleSizeType'))
            print('      filter',json.dumps({k:f.get(k) for k in('filterControls','filterId','rangeType','rangeValue','startDate','endDate','today')},ensure_ascii=False)[:200])
            print('      where',cond(f.get('filterControls') or []) if f.get('filterControls') else '')
        except Exception as e: print('     ERR',repr(e)[:200])
