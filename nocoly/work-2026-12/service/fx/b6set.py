import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/../service/fx')
from b6r import *
w=Sheet('Contracts'); i=json.load(open(UAT+'/work_project/ids.json'))['cB6']
v=[{'id':w.c(a.split('=')[0])['controlId'],'value':a.split('=')[1]} for a in sys.argv[1:]]
p=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',w.id,i,'-a',APP,'--ignore-rules','--fields-json',json.dumps(v)],capture_output=True,text=True); print((p.stdout+p.stderr)[-150:])
