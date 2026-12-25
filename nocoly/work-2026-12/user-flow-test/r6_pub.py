import r5_new as N,sys
from r5_new import *
N.LANE='finance'; W='6b2e29d6ffa867db91768ca8'
hap=lambda *a: subprocess.run(['hap','--profile','nocoly','workflow',*a],capture_output=True,text=True)
r=hap('update',W,'--help'); print(r.stdout[:600])
f=mk(W,'FIN-B7'); finish(f,'the Debit Note button: a draft linked to the document, with or without its lines')
