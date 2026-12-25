from fixlib import *
wid=open('r4_g2.id').read().strip(); f=Flow(wid,'CRM-G2','crm'); f.show()
try:
    n=f.id('The new members leave their other teams'); f.added.add(n); f.remove(n); f.show()
    f.publish(['The new members leave their other teams','The warning is over','The members of a team changed'],'the step that did nothing is taken out; only the warning is cleared after saving')
except BaseException as e: print('ERR',e); f.drop()
print(wf_info(wid))
W=Sheet('Sales Teams','CRM-G2','crm')
W.change({'Already in Other Teams':{'desc':'These teams have one of the members too. A person should be in one team only: take them out of the other team.'},'Members':{'desc':'The salespeople of this team. A person should be in one team only.'}},'texts say what happens')
