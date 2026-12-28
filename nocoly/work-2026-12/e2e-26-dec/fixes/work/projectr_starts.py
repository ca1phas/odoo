"""who writes a field that starts one of the figure's workflows, and may it start that workflow?"""
from projectr_lib import *
import glob,concurrent.futures as cf
I={w['id']:w for w in json.load(open('snap/wfindex.json'))}
want={'6b2b7e2bfde3866cd807f8ce':{'6ab0a847e54d2a34fa4e7b96':'Orders.Status','6ab0c5eae54d2a34fa4e8131':'Orders.Invoice Status','6b2b0dc13c113f17705fb42d':'Orders.Project'},'6b2b3c36f628c04aa331301f':{'6b2b296c60452c88e5560575':'Projects.Sales Order Item','6b2b404e3c113f1770606fef':'Projects.Sales Order'},'6b2b7e42fde3866cd8086c1a':{}}
inv=[c['controlId'] for c in Sheet('Invoices').controls if c['controlName']=='Status' and c['type'] in (9,11)][0]; want['6b2b7e42fde3866cd8086c1a'][inv]='Invoices.Status'
W={}
for p in glob.glob('health/wfd/*.json'):
    d=json.load(open(p)); i=os.path.basename(p)[:-5]; N={x['id']:x for x in d['nodes'].values()}
    for k,x in d['det'].items():
        if N.get(k,{}).get('typeId') not in (6,13): continue
        for a in x.get('fields') or []:
            for t,fl in want.items():
                if a.get('fieldId') in fl and (a.get('fieldValue') or a.get('fieldValueId') or a.get('isClear')): W.setdefault((i,d['name']),{}).setdefault(t,set()).add(fl[a['fieldId']])
def c(k):
    try: g=wf.get_process_config(s,k[0]); return k,g.get('triggerType'),g.get('processIds') or []
    except Exception as e: return k,'?',[str(e)[:60]]
with cf.ThreadPoolExecutor(8) as ex: R=list(ex.map(c,W))
for k,t,l in R:
    miss=[x for x in W[k] if x!=k[0] and (t==2 or (t==1 and x not in l))]
    if miss and I.get(k[0],{}).get('on',True): say(k[0],k[1][:64],'| type',t,'| may not start:',['; '.join(sorted(W[k][x]))+' -> '+{'6b2b7e2bfde3866cd807f8ce':'order figure','6b2b3c36f628c04aa331301f':'project item','6b2b7e42fde3866cd8086c1a':'invoice figure'}[x] for x in miss])
say(len(R),'writers read')
