import sys; sys.path.insert(0,'.')
from fixlib import *
import subprocess
v=sys.argv[1]; ws=ws_id('POS System'); K='4cc63a57-d388-46fe-a109-f32fc3854492'; F='6ae057d2cf693fce891b8b58'
r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','get',ws,K],capture_output=True,text=True); print('before',[l for l in r.stdout.splitlines() if F in l or 'Parked' in l][:3])
if v=='show': raise SystemExit
r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','record','update',ws,K,'--ignore-rules','-f',F+'='+v],capture_output=True,text=True); print(r.stdout[-200:],r.stderr[-300:])
