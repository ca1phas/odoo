from fixlib import *
R='6b2530753c113f17705cf194'
w=Sheet('Order Lines','SALESB-G1','sales')
r=copy.deepcopy(w.rule('A goods line is delivered by its delivery'))
for k in('ruleId','controlIds','worksheetId','appTimeZone'): r.pop(k,None)
r['name']='Route on a goods line only'; r['ruleItems'][0]['type']=1; r['ruleItems'][0]['controls'][0]['controlId']=R
if not [x for x in w.rules() if x['name']==r['name']]: print(w.save_rule(r,'Route shows on goods lines only'))
t=copy.deepcopy(w.rule('6abfa02f6f62fbbb4fe6bc18')); c=t['ruleItems'][0]['controls']
if R not in [x['controlId'] for x in c]:
    n=copy.deepcopy(c[0]); n['controlId']=R; c.append(n); w.save_rule(t,'Route is fixed too once the order is confirmed')
