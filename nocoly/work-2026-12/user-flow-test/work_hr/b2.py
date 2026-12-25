import sys; sys.path[:0]=['.','work_hr']
from fixlib import *
f=Flow('6b2ac333f628c04aa3d14912','HR-B2','hr')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==0)
    d=f.d(st); print('assign',d.get('assignFieldIds'))
    q=f.d('The first meeting that is not done')['filters'][0]['conditions'][0]; print(json.dumps(q[2],ensure_ascii=False))
    f.set(st,lambda d:d['assignFieldIds'].append('6ab24062bd43f55762227545'))
    def ch(d):
        c=d['filters'][0]['conditions'][0]; n=copy.deepcopy(c[2]); n.update(filedId='6b2bb3a560452c88e5580075',filedValue='Type creates a calendar event',filedTypeId=36,conditionId='29'); 
        n['conditionValues']=[]; c.append(n)
    f.set('The first meeting that is not done',ch)
    f.diff()
    print(json.dumps(f.d('The first meeting that is not done')['filters'][0]['conditions'][0][3],ensure_ascii=False)); print(f.d(st).get('assignFieldIds'))
    f.publish([f.nodes[st]['name'],'The first meeting that is not done'],'only a planned activity of a meeting type counts as the next interview; a changed type starts it too')
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
