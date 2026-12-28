"""own test activities by API (as the signed-in user): make a meeting, change it, read helper fields.   used by the LOST-14 test"""
import sys; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R)
from fixlib import *
from hap_cli.core import record as _rec
w=Sheet('Activities'); F={(c.get('alias') or c['controlName']):c for c in w.controls}
def cid(k): return F[k]['controlId']
def rec(rid,keys=('summary','state','meeting_start','meeting_end','date_deadline','meeting_location','meeting_videocall_url','x_activities__meeting_told','x_activities__to_tell','x_activities__applicant_invited')):
    r=_rec.get_record(s,w.id,rid); d=r['rowData']; d=json.loads(d) if isinstance(d,str) else d
    def v(x):
        try: x=json.loads(x) if isinstance(x,str) and x[:1]=='[' else x
        except ValueError: return x
        return [y.get('fullname') or y.get('name') or y.get('rowid') for y in x] if isinstance(x,list) and x and isinstance(x[0],dict) else x
    return {k.replace('x_activities__',''):v(d.get(cid(k))) for k in keys}|{'last by':v(d.get('uaid'))}
def change(rid,**k):
    """change fields of an own record as the signed-in user, workflows start as usual"""
    r=_rec.update_record(s,w.id,rid,[{'controlId':cid(a),'type':F[a]['type'],'value':x} for a,x in k.items()],app_id=APP,check_rules=False); return r.get('resultCode') if isinstance(r,dict) else r
