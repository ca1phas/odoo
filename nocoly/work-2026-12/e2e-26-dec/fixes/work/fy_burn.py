"""read-only: Burndown (sum of Change by day and stage) and Days in each stage, worked out from the rows as the two charts do; filters of the charts"""
import sys; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_stages import *
from hap_cli.core import chart as ch
nm={c['controlId']:c['controlName'] for c in ctr(LOG)}
r=s.report_call('custom/getPage',{'appId':'6b2b7e5612653931378f7077'},method='GET'); c=(r.get('data') or r)['components'] if 'components' in (r.get('data') or r) else r['components']
for x in c:
    if x.get('type')!=1 or not x.get('value'): continue
    d=ch.get_chart(s,x['value']); d=d.get('data',d)
    if d.get('name') in('Burndown','Days in each stage') and LOG in json.dumps(d): print(d['name'],x['value'],'rows',[ (z.get('controlName')) for z in (d.get('pivotTable') or {}).get('lines') or []],'filter:',[(nm.get(f['controlId'],f['controlId']),f['filterType'],f.get('values') or f.get('value')) for f in (d.get('filter') or {}).get('filterControls') or []])
