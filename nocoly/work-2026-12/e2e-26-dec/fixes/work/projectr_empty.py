from projectr_b5_sub2 import *
J='fixes/work/projectr_made.json'; M=json.load(open(J)) if os.path.exists(J) else {}
o=json.load(open('state/E2E-PRJ-12.json'))['runs']['4']['o']
if 'none' not in M:
    M['none']=mk('Projects',{'Name':'TEST 26DEC PRJR project without an order'}); json.dump(M,open(J,'w'))
if 'only' not in M:
    M['only']=mk('Projects',{'Name':'TEST 26DEC PRJR project without tasks','Sales Order':o}); json.dump(M,open(J,'w'))
say(M); time.sleep(12)
for k in ('none','only'): say(k,get('Projects',M[k],['Name','Sales Order','Sales Order Item','Still to Invoice','Analytic Account']))
test(M['none'],M['only'])
