"""python3 lb/look.py <reference> <how many at once>   the trial that lets a transfer look for stock"""
import sys,time,datetime,concurrent.futures as cf
from lib import *
from lib import _wf
F=json.load(open('lb/turn.json')); X=F['trial2']; n=int(sys.argv[2])
info=_wf.get_process_api_info(s,X); inp=[dict(c,value=sys.argv[1]) for c in (info.get('inputs') or info.get('controls') or [])]
with cf.ThreadPoolExecutor(n) as ex: print(now().strftime('%H:%M:%S'),[str(r)[:40] for r in ex.map(lambda k: s.workflow_call('process/startProcessByPBC',{'processId':X,'appId':APP,'title':sys.argv[1],'controls':inp}),range(n))])
