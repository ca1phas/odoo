from crmnew import *
W='6b2deed3e4b29d3f7dbd4da5'; LEAD='7ecdb0f5-5abb-4e88-b9ed-a1044e8e2614'; K,P='2fd84f1b-8640-4e7d-9897-ccc52356296c','11202197-79a4-4367-ba40-bfa56551b581'; NEG='d64f5a3b-3695-4e17-88b3-f4148e0995eb'; TEAM='6aad117cbd43f55762c75870'; STAGE='6aad117ce54d2a34fa4e5841'
def upd(fid,v):
    r=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',ws_id('Leads'),LEAD,'-a',APP,'--ignore-rules','--fields-json',json.dumps([{'id':fid,'value':[v]}])],capture_output=True,text=True)
    if r.returncode: print(r.stderr[:300],r.stdout[:200]); sys.exit()
def stage():
    r=subprocess.run(['hap','--profile','nocoly','worksheet','record','get',ws_id('Leads'),LEAD,'-a',APP,'--json'],capture_output=True,text=True).stdout
    return 'Negotiation' if 'TEST UAT CRM Negotiation' in r else 'other'
def rounds():
    t0=now(); 
    def hist(): return subprocess.run(['python3','hist.py','--since',t0.strftime('%Y-%m-%d %H:%M'),'--wf',W,'--status','all'],capture_output=True,text=True).stdout
    upd(TEAM,K); time.sleep(12); upd(STAGE,NEG); time.sleep(3); upd(TEAM,P); time.sleep(14); print('A to Penang from Negotiation: stage now',stage())
    upd(STAGE,NEG); time.sleep(3); upd(TEAM,K); time.sleep(14); print('B to Klang with Negotiation: stage now',stage()); print(hist())
if __name__=='__main__': rounds()
