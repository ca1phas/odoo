#!/usr/bin/env python3
"""read-only: list the components of a custom page and what each chart counts. ./crm_pages.py <page id>"""
import json,os,sys
from hap_cli.core.session import Session
from hap_cli.core import page as pg, chart as ch
R=os.path.dirname(os.path.abspath(__file__)); s=Session.load('nocoly')
names={}; wsn={}; opts={}; views={}
for f in os.listdir(f'{R}/snap/ws'):
    j=json.load(open(f'{R}/snap/ws/{f}'))['info']; wsn[j['worksheetId']]=j['name']
    for v in j['views']: views[v['viewId']]=v['name']
    for c in j['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[o['key']]=o['value']
def nm(x): return names.get(x,x)
p=pg.get_page(s,sys.argv[1],verify=False)
p=p.get('data',p)
if '--raw' in sys.argv: print(json.dumps(p,ensure_ascii=False)[:6000]); sys.exit()
comps=p.get('components') if isinstance(p,dict) else p
for c in comps or []:
    t=c.get('type'); v=c.get('value'); print('---','type',t,'name',c.get('name') or (c.get('config') or {}).get('name'),'value',str(v)[:160], 'reportType',c.get('reportType'))
    if t in (1,'1','analysis') and v:
        try:
            d=ch.get_chart(s,v,page_id=sys.argv[1]); d=d.get('data',d)
        except Exception as e: print('   cannot read',repr(e)[:200]); continue
        f=d.get('filter') or {}
        def slim(b):
            if not isinstance(b,dict): return b
            return {k:(nm(b[k]) if k=='controlId' else b[k]) for k in b if b[k] not in (None,'',[],{},0,False) and k in('controlId','controlName','rename','normType','emptyType','particleSizeType','showNumber','dot','suffix','prefix','unit','subTotal','sum','filter')}
        print('   ',d.get('name'),'| worksheet',wsn.get(d.get('appId'),d.get('appId')),'| view',views.get(f.get('viewId'),f.get('viewId')),'| chart type',d.get('reportType'),'| range',f.get('rangeType'),f.get('rangeValue'),nm(f.get('filterRangeId')),'| desc',d.get('desc'))
        print('      x',slim(d.get('xaxes')),'split',slim(d.get('split')),'y',[slim(y) for y in d.get('yaxisList') or []],'right',[slim(y) for y in ((d.get('rightY') or {}).get('yaxisList') or [])], 'formulas',[ (x.get('controlName'),x.get('dataSource')) for x in d.get('formulas') or []])
        if d.get('pivotTable'): 
            pt=d['pivotTable']; print('      pivot lines',[slim(x) for x in pt.get('lines') or []],'cols',[slim(x) for x in pt.get('columns') or []])
        fc=f.get('filterControls') or []
        def cond(fs):
            o=[]
            for x in fs or []:
                if x.get('groupFilters'): o.append('('+cond(x['groupFilters'])+')')
                else: o.append(f"{nm(x.get('controlId'))} op{x.get('filterType')} {[opts.get(y,y) for y in (x.get('values') or [])] or x.get('value')} range{x.get('dateRange')} {'&' if x.get('spliceType')==1 else '|'}")
            return ' '.join(o)
        print('      filter',cond(fc), f.get('filterResolveError') or '')
