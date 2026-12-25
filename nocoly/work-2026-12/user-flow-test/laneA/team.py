"""python3 laneA/team.py show | set <1|2> <me,wf,...> | mail <1|2> <text>    (API writes on my two test teams only)"""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
T={'1':'2fd84f1b-8640-4e7d-9897-ccc52356296c','2':'11202197-79a4-4367-ba40-bfa56551b581'}; WS='6aad0f727d58b0f4493141c4'; M='6aad0f72bd43f55762c7580f'; E='6aad0f72bd43f55762c7580c'
P={'me':'f6e0fd6a-2667-4397-a758-e7333e49f24d','wf':'user-workflow'}
def show():
    for k,i in T.items():
        d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':WS,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=d.get('data',d); r=json.loads(d['rowData'])
        print(k,r.get('6aad0f72bd43f55762c7580a'),'| active',r.get('6aad0f72bd43f55762c75810'),'| members',[(a['accountId'][:13],a['fullname']) for a in json.loads(r.get(M) or '[]')],'|',r.get(E),'| warn',r.get('6b2e1bc260452c88e55a47cd'))
def upd(k,fid,val,wfon=True):
    c=['hap','--profile','nocoly','worksheet','record','update',WS,T[k],'-a',APP,'--ignore-rules','--no-defaults','--fields-json',json.dumps([{'id':fid,'value':val}])]+([] if wfon else ['--no-workflow'])
    r=subprocess.run(c,capture_output=True,text=True); print((r.stdout+r.stderr).strip()[:300])
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='set': upd(a[1],M,[P[x] for x in a[2].split(',') if x])
    if a[0]=='mail': upd(a[1],E,a[2])
    show()
