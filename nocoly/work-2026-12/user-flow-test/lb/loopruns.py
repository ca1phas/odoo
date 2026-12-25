"""python3 lb/loopruns.py <since>   runs of the turn sub-process and of its loop"""
import sys
from lib import *
from hap_cli.core import instance as I
F=json.load(open('lb/turn.json'))
for k in ('trial','turn','body'):
    R=I.get_history_list(s,F[k],page_size=60,start_date=sys.argv[1])['data'] or []
    print(k,len(R))
    for r in R[:int(sys.argv[2]) if len(sys.argv)>2 else 6]:
        d=I.get_history_detail(s,r['id']); d=d.get('data',d)
        print('  ',r['createDate'][11:],(r.get('completeDate') or 'running')[-8:],r['status'],(r.get('instanceLog') or {}).get('causeMsg'),[(w['flowNode']['name'][:28],w['startDate'][11:],(w['endDate'] or '')[11:],w['status']) for w in d['works']][:9])
