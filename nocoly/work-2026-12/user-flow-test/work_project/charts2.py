import json,re,sys,os
sys.argv=['x']; exec(open('cfg.py').read().split("skip={")[0])
P={'Timesheet Analysis':'6b2ac89a880b6e1f7f90612f','Project Margins':'6b2b7c240463b3f6b07ef71f','Task Analysis':'6b2b7e5612653931378f7077'}
NT={1:'SUM',2:'MAX',3:'MIN',4:'AVG',5:'COUNT?'}
for n,p in P.items():
    d=json.load(open(f'page_{p}.json')); d=d.get('data',d)
    print('=====',n)
    for c in d['components']:
        if str(c['type'])!='1':
            print('  component type',c['type'],c.get('title'),str(c.get('value'))[:60],rd(c.get('viewId') or ''), 'config',rd(json.dumps(c.get('config') or {},ensure_ascii=False))[:300]); continue
        g=json.load(open(f"chart_{c['value']}.json"))
        f=g.get('filter') or {}
        y=['%s %s %s%s'%(NT.get(a.get('normType'),a.get('normType')),rd(a.get('controlId')),('as '+a['rename']) if a.get('rename') else '',(' cond '+' && '.join(filt((a.get('filter') or {}).get('filterControls') or a.get('filters') or []))) if (a.get('filter') or a.get('filters')) else '') for a in g.get('yaxisList') or []]
        x=g.get('xaxes') or {}
        pv=g.get('pivotTable') or {}
        print('  *',c['name'],'| chart type',g.get('reportType'),'| on',rd(g.get('appId')),'| x',rd(x.get('controlId') or ''),x.get('particleSizeType') or '','| y',y,'| split',rd((g.get('split') or {}).get('controlId') or ''),'| lines',[(rd(a.get('controlId')),a.get('particleSizeType')) for a in pv.get('lines') or []],'cols',[(rd(a.get('controlId')),a.get('particleSizeType')) for a in pv.get('columns') or []],'| FILTER',' && '.join(filt(f.get('filterControls'))),'| view',f.get('viewId'),'| range',rd(f.get('filterRangeId') or ''),f.get('rangeType'),f.get('rangeValue'))
