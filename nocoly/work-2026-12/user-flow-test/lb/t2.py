from lib import *
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
SN='Inventory Sub - one reservation of a transfer at a time'
f=mk(F['trial']); st=next(i for i,r in f.nodes.items() if r['type']==0)
if 't' not in F:
    n=f.add(st,SEARCH,'The transfer',action='406',ws=TR)
    f.set(n,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,'The transfer',7,'406','6ac3275b896787ba3630ba04','Reference',2,'1',[const('URY/STOR/03854')])]]}]}); F['t']=n; sv()
if 'x' not in F:
    x=f.add(F['t'],SUB,'It waits for its turn',ws=TR)
    f.set(x,{'appId':TR,'appType':1,'selectNodeId':F['t'],'executeType':2,'subProcessId':'','subProcessName':SN,'nextExecute':True,'fields':[],'executeAllCount':50000}); f._read()
    F['x']=x; F['turn']=f.det[x]['subProcessId']; sv()
print(F); f.show()
g=mk(F['turn']); g.show(); gs=next(i for i,r in g.nodes.items() if r['type']==0); print(json.dumps(g.det[gs],ensure_ascii=False)[:500]); print(wf_info(F['turn']))
c=_wf.get_process_config(s,F['turn']); print(c.get('processVariables'),c.get('triggerType'))
