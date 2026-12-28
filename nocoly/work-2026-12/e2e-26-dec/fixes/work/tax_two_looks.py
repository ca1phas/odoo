import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from tax_wait import *
from hap_cli.core import workflow as _wf, flow_node as _fn
SWP='6ac3409e6f62fbbb4fe6e9b4'; u=json.load(open(P))['sub']; f=mk(u); b0=wf_info(u)
json.dump(dict(info=b0,nodes=f.raw,details=f.det),open(f"{FIX}/backup/{u}.{now():%d%H%M%S}.json",'w'),ensure_ascii=False)
N1,N2,N3='How long its taxes may still take','Do its taxes follow now?','Do its taxes follow after that?'; a=f.id('The fiscal position at home'); c=f.id(N1)
f.set(c,dict(code=C1)); f.results(c,dict(made='2026-12-26 18:00',now='2026-12-26 18:00:05',fp='2',cc='SG',home='1',homecc='MY'))
T=dict(fp='2',swapped='',cc='SG',total='540',home='1',homecc='MY',ids='["a"]',keys='["product"]',totals='["540"]',plus='0')
def inputs(e,m,plus): return dict(fp=f'${e}-{FPID}$',swapped=f'${e}-{SWP}$',cc=f'${e}-{CC}$',total=f'${e}-{TOT}$',home=f'${a}-{HID}$',homecc=f'${a}-{HCC}$',ids=f'${m}-rowid$',keys=f'${m}-6ac340af5e337edf2bf1c29d$',totals=f'${m}-6aad1437bd43f55762c758b0$',plus=plus)
e,m,g=f.id('The document now'),f.id('Its product lines now'),f.id(N2)
f.set(g,dict(code=C2,inputDatas=[dict(name=k,value=v,type=None,nodeId='') for k,v in inputs(e,m,'0').items()])); f.results(g,T); f._read()
old=[i for i,r in f.nodes.items() if r['name']=='Let them follow the fiscal position' and r['type']==DELAY and [x['name'] for x in f.rows].index('The document now')>[x['id'] for x in f.rows].index(i)]
if old: _fn.delete_node(s,u,old[0]); f._read(); say('  first wait taken out')
h=f.id('A little longer'); f.set(h,dict(secs((g,N2)),name='Let them follow the fiscal position'))
S3,M3='The document after that','Its product lines after that'; st=f.rows[0]['id']; sn=f.rows[0]['name']
e2=f.add(h,SEARCH,S3,action='406',ws=INV); f.set(e2,{'appId':INV,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(e2,S3,7,'406','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])]]}]})
m2=f.add(e2,MANY,M3,action='400',ws=LINE); f.set(m2,{'appId':LINE,'appType':1,'actionId':'400','execute':True,'numberFieldValue':{'fieldValue':'100'},'filters':[{'spliceType':1,'conditions':[[cond(m2,M3,13,'400','6aaa2baae43d174ab3749dea','Invoice',29,'33',[ref(e2,S3,7,'406','rowid','Record ID')],1),cond(m2,M3,13,'400','6aaa2b81e54d2a34fa4e022d','Product',29,'7',en=1)]]}]})
g2=code(f,m2,N3,inputs(e2,m2,'5'),C2,T)
q=branch(f,g2,'Do they all follow after that?','Not yet',[[cond(g2,N3,14,'102','more','more',2,'1',[dict(value='yes')],at=12)]],'Yes'); h2=f.add(q[0],DELAY,'A little longer'); f.set(h2,secs((g2,N3))); f._read(); f.show()
ok,t=f.check(); say('valid',ok,'' if ok else t[:500])
if ok and '--publish' in sys.argv: r=_wf.publish(s,u,True); say('published',(r or {}).get('isPublish'),wf_info(u)['version'],'before',b0['version'])
