from fixlib import *
A=Sheet('Stages').c('Active')['controlId']; FO=Sheet('Stages').c('Folded in Pipeline')['controlId']
for wid,step in (('6b2be960becccd95cfb1c60b','The first stage'),('6b2deed3e4b29d3f7dbd4da5','The first stage the team has')):
    f=Flow(wid,'CRM-G1','crm')
    try:
        def ch(d):
            for q in d['filters']:
                for g in q['conditions']:
                    if any(c['filedId']==A for c in g): continue
                    c=copy.deepcopy([x for x in g if x['filedId']==FO][0]); c.update(filedId=A,filedValue='Active',conditionId='29'); g.append(c)
        f.set(step,ch); f.publish([step],'an archived stage is never the first stage')
    except BaseException as e: print('ERR',repr(e)); f.drop()
