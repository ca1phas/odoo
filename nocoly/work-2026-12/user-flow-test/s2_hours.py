import subprocess,json
W='6b20095c6833155b66a63998'; PR=json.load(open('work_project/ids.json'))
from fixlib import *
r=json.loads(subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','get',W,PR['b11h1']],capture_output=True,text=True).stdout); 
t=json.dumps(r); print(t[:300])
import re
i=t.find('"project_id"'); i=i if i>=0 else t.find('Projects'); print(t[i:i+300]); proj=re.findall(r'[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}',t[i:i+600])[0]; print(proj)
T='6e683938-1477-44d9-852d-62f13d8a69fa'; X='d9331d93-b357-4c42-b6d8-940ed86bb5ef'
for d,q,sol in (('2026-12-01',1,0),('2026-12-15',3,0),('2026-12-31',1.5,0),('2027-01-02',4,0),('2027-01-02',2,1)):
    f=[{'id':'6b20095da62994a5e39a4107','value':'TEST UAT SALES2 b11 '+d+(' extra' if sol else '')},{'id':'6b20095da62994a5e39a4108','value':d},{'id':'6b20095da62994a5e39a410c','value':q},{'id':'6b201dbae65be97d248389b1','value':[proj]}]
    f+= [{'id':'6b2b297a60452c88e55605be','value':[X]}] if sol else [{'id':'6b201dbae65be97d248389af','value':[T]}]
    p=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','create',W,'--ignore-rules','--fields-json',json.dumps(f)],capture_output=True,text=True); print(p.returncode,(p.stdout+p.stderr)[:120].replace('\n',' '))
