import sys; sys.path.insert(0,'.')
from fixlib import *
v=Sheet('POS Configs','POS-B4','pos')
j=Sheet('Journals','POS-B4','pos')
for w in (v,j,Sheet('POS Presets','POS-B4','pos')):
    for r in w.rules():
        if any(i['type']==6 for i in r['ruleItems']): print(json.dumps(r,ensure_ascii=False)[:1800]); break
