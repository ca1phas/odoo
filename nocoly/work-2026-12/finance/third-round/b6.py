import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6b2a0550ffa867db911caa42','PURCHASE-B6','finance')
try:
    cs=[c for n in('6b2a0565f628c04aa345f1bb','6b2a0565f628c04aa345f1bc') for g in f.d(n).get('conditions') or [] for c in g]; print(json.dumps(cs,ensure_ascii=False)[:700])
    def ch(d):
        a=json.loads(json.dumps(d['fields'][0])); a.update(fieldId='later',desc='later',fieldValue='1'); d['fields'].append(a)
    f.set('Each order line takes its bill lines',ch)
    def co(d):
        c=d['code']; i=c.index("} else if (mode === 'after') {"); j=c.index("} else {\n  output = { left:",i)
        c=c[:i]+"""} else if (mode === 'after') {
  var with_ = str(input.order) || 'the order';
  var rest = list(input.names).map(function (n) { return str(n).split('\\n')[0] || 'a line without a label'; });
  var few = rest.slice(0, 10).join('; ') + (rest.length > 10 ? '; and ' + (rest.length - 10) + ' more' : '');
  var took = list(input.was).filter(str).length > rest.length;      // was: the lines that were not matched before this order
  output = { took: took ? '1' : '0', text: !took ? 'Nothing was matched: ' + with_ + ' has no line, or nothing left to bill, for ' + (few || 'this bill') + '.'
    : !rest.length ? 'Matched with ' + with_ + '. Every product line of this bill is matched.'
    : 'Matched with ' + with_ + '. Not matched, because it has no line or nothing left to bill for: ' + few + '. Choose another order for what is left.' };
"""+c[j:]
        c=c.replace("//   after: names (the labels of the lines still not matched), linked (a line that is matched, or nothing), order.\n//     Out: text,","//   after: names (the labels of the lines still not matched), was (the lines not matched before this order), order.\n//     Out: took '1' or '0' (did this order take a line), text,")
        d['code']=c
        for x in d['inputDatas']:
            if x['name']=='linked': x['name']='was'; x['value']='$6b2a0564fde3866cd8f5a5c6-rowid$'
    f.set('How did it go?',co)
    f.results('How did it go?',{'mode':'after','names':'["B"]','was':'["x","y"]','order':'P1'})
    c=json.loads(json.dumps(f.d('6b2a056ff628c04aa3461a87')['conditions'][0][0])); c.update(nodeId=f.id('How did it go?'),nodeName='How did it go?',nodeType=14,actionId='102',filedId='took',filedValue='took',conditionId='1',conditionValues=[{'nodeId':'','controlId':'','value':'1'}])
    if cs: c['filedTypeId']=cs[0]['filedTypeId']; c['conditionValues'][0]=dict(cs[0]['conditionValues'][0],value='1')
    f.set('6b2a056ff628c04aa3461a87',lambda d:d.update(conditions=[[c]],operateCondition=[[c]]))
    print(json.dumps(f.d('6b2a056ff628c04aa3461a87')['conditions'],ensure_ascii=False)[:700]); f.diff()
    if 'go' in sys.argv: f.publish(['Each order line takes its bill lines','How did it go?','Yes'],'Purchase Matching: an order takes only what it still has to bill; the rest stays for another order, and the message says so')
    else: f.drop()
except Exception as e: print('ERR',repr(e)); f.drop()
