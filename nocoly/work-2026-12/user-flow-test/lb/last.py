"""python3 lb/last.py <since> [n]  short: runs of the turn sub-process, how many rounds, how long"""
import sys,collections
from lib import *
from hap_cli.core import instance as I
F=json.load(open('lb/turn.json'))
R=I.get_history_list(s,F['turn'],page_size=60,start_date=sys.argv[1])['data'] or []
for r in R[:int(sys.argv[2]) if len(sys.argv)>2 else 12]: print(r['createDate'][11:],(r.get('completeDate') or 'running')[-8:],r['status'],r['title'],(r.get('instanceLog') or {}).get('causeMsg'))
R=I.get_history_list(s,F['body'],page_size=4,start_date=sys.argv[1])['data'] or []
for r in R:
    d=I.get_history_detail(s,r['id']); d=d.get('data',d); w={x['flowNode']['name']:x for x in d['works']}
    print('  round',r['createDate'][11:],'took it:',bool(w.get('It takes the turn, if nobody has it',{}).get('sourceId')),'has it:',bool(w.get('Has it got the turn?',{}).get('sourceId')))
