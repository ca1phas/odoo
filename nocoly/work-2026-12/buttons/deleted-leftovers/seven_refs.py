"""who names the seven buttons, or the workflows they start: every workflow (as of 25 Dec 19:00), pages, own screens, the deck, the repository.  Read only."""
import sys,json,re,os,glob; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons'); from seven import SEVEN
S='/tmp/claude-0/s/904649822862/scratchpad/'; FL={}
for f in('flows.jsonl','flows2.jsonl'):
    for l in open(S+'dates/'+f,encoding='utf-8'): o=json.loads(l); FL[o['id']]=(o,l)
W={}
for i in SEVEN:
    mine=[o for o,l in FL.values() if o['nodes'] and i in json.dumps(o['nodes'][0]['d'])]; W[i]=[(o['id'],o['name'],o['on'],len(o['nodes'])) for o in mine]
    named=[(o['name'],o['on'],[n['name'] for n in o['nodes'] if i in json.dumps(n['d'])][:3]) for o,l in FL.values() if i in l and o['id'] not in [w[0] for w in W[i]]]
    print(SEVEN[i],'| starts',W[i],'| named in other workflows',named)
    for w in W[i]: print('      its workflow is called by',[(o['name'],o['on'],[n['name'] for n in o['nodes'] if w[0] in json.dumps(n['d'])][:3]) for o,l in FL.values() if w[0] in l and o['id']!=w[0]] or 'nobody')
json.dump(W,open(S+'buttons/seven_flows.json','w'),ensure_ascii=False)
ids=list(SEVEN)+[w[0] for l in W.values() for w in l]
for r in(S+'deck/plugin/src','/home/user/odoo/nocoly/deck/src','/home/user/odoo/nocoly/screens','/home/user/odoo/nocoly/pos','/home/user/odoo/nocoly/build','/home/user/odoo/nocoly/artifacts/ems-buttons'):
    for d,_,fs in os.walk(r):
        if 'node_modules' in d: continue
        for f in fs:
            p=os.path.join(d,f)
            if os.path.getsize(p)>30e6: continue
            t=open(p,encoding='utf-8',errors='ignore').read(); h=[i for i in ids if i in t]
            if h: print('FILE',p.replace(S,'').replace('/home/user/odoo/',''),h)
