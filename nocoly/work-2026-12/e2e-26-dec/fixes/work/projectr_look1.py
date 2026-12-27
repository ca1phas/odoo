from projectr_lib import *
I={w['id']:w for w in json.load(open('snap/wfindex.json'))}
for w in ('6b2b4168ffa867db91f36f7f','6b2b3c36f628c04aa331301f','6b2b0e9ee4b29d3f7dfa2f49','6b2b7e2bfde3866cd807f8ce','6b2b7e42fde3866cd8086c1a','6b2b7e6cfde3866cd8093728','6b2acdddf628c04aa3dda03a','6b2acc95ffa867db91a0d099','6b2b5d78ffa867db9105f039','6b2dfc68ffa867db915e1baf'):
    c=wf.get_process_config(s,w); i=wf_info(w)
    say(w[-6:],i['name'][:70],'| type',c.get('triggerType'),'| exec',c.get('executeType'),'|',[I.get(x,{}).get('name',x)[:60] for x in c.get('processIds') or []],'|',i['last'],i['by'],i['version'][-6:],i['status'])
P={c['controlName']+('' if c['type']!=34 else ''):c['controlId'] for c in Sheet('Projects').controls}
pr=rows('Projects'); json.dump(pr,open('fixes/work/projectr_projects.json','w'))
say(len(pr),'projects')
SO,SOI,SOS,STI='6b2b404e3c113f1770606fef','6b2b296c60452c88e5560575','6b2b0dc13c113f17705fb42e','6b2b7b60ee32e0febcf24040'
n=0
for r in pr:
    a,b,c=rel(r.get(SO)),rel(r.get(SOI)),r.get(SOS)
    if a or b or (c and c not in ('0','[]')):
        n+=1
        if n<=6: say(r[P['Name']][:60],'| SO',a,'| item',b,'| orders',str(c)[:60],'| still',r.get(STI))
say(n,'with an order')
