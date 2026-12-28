"""LOST-15: does the approver follow? The former manager's user is the system account Workflow, so no colleague is touched.   python3 fixes/work/crmr_mgr2.py <times> [nocoach]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from crmr_mgr import *
from hap_cli.core import record as _rec
SYSU='user-workflow'; n=int(sys.argv[1]); x=rec(J['X'])
d=_rec.get_record(s,w.id,J['X'])['rowData']; d=json.loads(d) if isinstance(d,str) else d
if 'user-workflow' not in str(d.get(F['user_id']['controlId'])): print('user of the former manager set',change(J['X'],user_id=who(SYSU)))
for k in range(n):
    change(J['E'],parent_id=rel(J['X'])); time.sleep(11)
    change(J['E'],leave_manager_id=who(SYSU),expense_manager_id=who(SYSU),**({'coach_id':'[]'} if 'nocoach' in sys.argv else {})); time.sleep(2); b=rec(J['E']); t=now().strftime('%H:%M:%S')
    change(J['E'],parent_id=rel(J['T'])); time.sleep(14); a=rec(J['E'])
    print(t,'before: approvers',b['leave_manager_id'],b['expense_manager_id'],'coach',b['coach_id'],'| after: time off',a['leave_manager_id'],'expense',a['expense_manager_id'],'coach',a['coach_id'],'previous',a['x_previous_parent_ref'],flush=True)
