import json,collections
from hap_cli.core.session import Session
from hap_cli.core import worksheet as W
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
from role_new import *
ID={n:i for i,n in D['sheets'].items()}
def add(l): return [n for n in M if R[n][ID[l]]['canAdd'] and sees(R[n][ID[l]])]
for l in('Repair Orders','Invoices','Payments','Journal Items','Manufacturing Orders','Leads','Bills of Materials','Orders','Purchase Orders','Stock Move Lines','Analytic Lines','Bank Transactions'):
    if l in ID: print('may add',l,'→',add(l))
def views(l,roles):
    for n in roles: print('  ',n,'→',[v['viewName'] for v in R[n][ID[l]]['views'] if v['canRead']],'read',R[n][ID[l]]['readLevel'],'edit',R[n][ID[l]]['editLevel'])
for l in('Analytic Lines','Activities','POS Payments','Work Orders','Services'):
    print(l); views(l,[n for n in M if sees(R[n][ID[l]])])
for l,vn in(('POS Payments','Unpaid Orders'),('Activities','Meetings Calendar'),('Analytic Lines','Not Billed'),('Work Orders','Planning'),('Services','All')):
    vs=W.get_views(s,ID[l],APP) if hasattr(W,'get_views') else None
    for v in (vs or []):
        if v.get('name')==vn: print(vn,json.dumps(v.get('filters'),ensure_ascii=False)[:600])
