from crmnew import *
import sys
W='6b2deed3e4b29d3f7dbd4da5'; LEAD='7ecdb0f5-5abb-4e88-b9ed-a1044e8e2614'; K,P='2fd84f1b-8640-4e7d-9897-ccc52356296c','11202197-79a4-4367-ba40-bfa56551b581'; NEG='d64f5a3b-3695-4e17-88b3-f4148e0995eb'
def upd(fid,v):
    r=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',ws_id('Leads'),LEAD,'-a',APP,'--ignore-rules','--json','--controls-json' ,json.dumps([{'controlId':fid,'type':29,'value':json.dumps([{'sid':v}])}])],capture_output=True,text=True)
    if r.returncode: print(r.stderr[:300],r.stdout[:200]); sys.exit()
def publish(fn1,fn2):
    f=Flow(W,'CRM-B5','crm')
    try: f.set('Its stage, when',fn1); f.set('The first stage the team has',fn2); f.publish(['Its stage','The first stage'],'trial of the or-search')
    except BaseException: f.drop(); raise

def one(d,i): d['filters']=[d['filters'][i]]; d['filters'][0]['spliceType']=1
publish(lambda d: one(d,1), lambda d: one(d,0))     # own team only  /  no team at all (8)
time.sleep(4); upd(TEAM:='6aad117cbd43f55762c75870',P); time.sleep(15); print('to Penang, stage Negotiation'); 
upd('6aad117ce54d2a34fa4e5841',NEG); upd(TEAM,K); time.sleep(12)
print(subprocess.run(['python3','hist.py','--since',(now()-datetime.timedelta(minutes=2)).strftime('%Y-%m-%d %H:%M'),'--wf',W,'--status','all'],capture_output=True,text=True).stdout)
