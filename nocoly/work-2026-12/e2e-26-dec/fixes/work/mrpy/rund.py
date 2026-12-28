"""rund.py <run id> [word ...]   the steps of one run with times; with words: raw data of the steps whose name has the word (short)"""
import sys, json
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s
from hap_cli.core import instance as I
def det(i): return I.get_history_detail(s,i)
if __name__=='__main__':
    i=sys.argv[1]; w=[x.lower() for x in sys.argv[2:]]; d=det(i)
    print(d.get('title'),d.get('createDate'),'->',d.get('completeDate'),'status',d.get('status'),str((d.get('instanceLog') or {}).get('causeMsg') or '')[:200])
    for x in d.get('works') or []:
        n=x.get('flowNode') or {}; nm=n.get('name') or ''
        if not w: print(' -',nm,'|',x.get('status'),'|',str(x.get('receiveDate') or x.get('startDate') or x.get('createDate'))[11:23],str(x.get('operationTime') or x.get('completeDate') or '')[11:23],'|',str((x.get('instanceLog') or {}).get('causeMsg') or '')[:160])
        elif any(q in nm.lower() for q in w): print(nm,'::',json.dumps(x,ensure_ascii=False)[:2500])
