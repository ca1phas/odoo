from fixlib import *
for n in ['Invoice Lines','Taxes']:
    w=Sheet(n,'FIN-B13',lane='finance') 
    cs=getattr(w,'ctrls',None) or getattr(w,'controls',None) or getattr(w,'cs',None)
    print('==',n, [k for k in w.__dict__][:20])
    if cs:
        for c in (cs.values() if isinstance(cs,dict) else cs): print(' ',c['controlId'][-4:],c['type'],c['controlName'],'|',c.get('alias'),'|',c.get('dataSource','')[:30],'|',(c.get('desc') or c.get('hint') or '')[:60])
