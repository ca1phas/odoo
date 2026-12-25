import json,sys
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
m=json.load(open(R+'menu.json')); ids={x['name']:x['id'] for x in m if x['type']==0}; nm={x['id']:x['name'] for x in m}
SYS={'Record ID','Owner','Creator','Creation Time','Last Modified Time','Last modified by','Workflow Name','Node Owner','Initiator','Initiation Time','Node Start Time','Approved Time','Deadline','Time Left','Process Status'}
for n in sys.argv[1:]:
    w=json.load(open(R+'ws/%s.json'%ids[n])); i=w['info']; cs=i['template']['controls']
    out=[]
    for c in sorted(cs,key=lambda c:(c['row'],c['col'])):
        fp=c.get('fieldPermission') or '111'
        if c['controlName'] in SYS or fp[0]=='0' or c['type'] in (22,10010,49,53) and c['type']!=53: continue
        t=c['type']; s=c['controlName']+'('+str(t)+('>'+nm.get(c['dataSource'],'?')+('*' if c['enumDefault']==2 or t==34 else '') if t in(29,34) else '')+')'
        if t in(9,10,11): s+='['+'/'.join(o['value'] for o in c['options'] if not o.get('isDeleted'))[:90]+']'
        out.append(s)
    v=i['views'][0]
    print('##',n,i['count'],'|',' · '.join(out)[:1500]); print('   V',[v['name'] for v in i['views']],'B',[b['name'] for b in w['btns']])
