import sys; sys.path.insert(0,'.')
from fixlib import *
T=Sheet('Operation Types'); o={x['value']:x['key'] for x in T.c('Type of Operation')['options']}; print(o)
w=Sheet('Purchase Orders','PURCHASE-B13','purchase')
def ch(c):
    a=copy.deepcopy(c['advancedSetting']); fs=json.loads(a['filters']); assert fs[0]['controlId']=='6ac322a55e337edf2bf1bdec'
    fs[0]['values']=fs[0]['values'][:1]+[o['Dropship']]; a['filters']=json.dumps(fs,ensure_ascii=False,separators=(',',':')); c['advancedSetting']=a
    c['desc']='The receipt this order arrives on. Empty: Shah Alam: Receipts. Dropship: the vendor delivers straight to the customer.'
print(w.c('Deliver To').get('desc'))
w.change({'Deliver To':ch,'Dropship Address':{'desc':'The customer the vendor delivers to.'}},'Dropship can be chosen')
r=w.rule('Dropship Address goes'); n=len(r['ruleItems']); r['ruleItems']=[i for i in r['ruleItems'] if i['type']!=4]; assert len(r['ruleItems'])==n-1
w.save_rule(r,'Deliver To stays open on a request; the rule for confirmed orders closes it')
