# usage: ws.py <worksheet name>[...]  [--v] views  [--b] buttons  [--o] options full  [--g word]
import json,sys,os
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
menu=[m for m in json.load(open(S+'/menu.json')) if m['type']==0]
byname={}
for m in menu: byname.setdefault(m['name'],m['id'])
byid={m['id']:m['name'] for m in menu}
args=sys.argv[1:]; flags={a for a in args if a.startswith('--')}; names=[a for a in args if not a.startswith('--')]
T={2:'text',3:'tel',5:'mail',6:'num',8:'money',9:'opt',10:'opts',11:'drop',14:'file',15:'date',16:'dt',22:'HEAD',26:'user',27:'dept',28:'star',29:'rel',30:'look',31:'form',33:'auto',34:'SUB',36:'bool',37:'roll',38:'datef',40:'place',41:'rich',42:'sign',45:'embed',47:'barc',49:'btn',50:'api',51:'query',52:'TAB',53:'func',10010:'note'}
for n in names:
    i=byname.get(n)
    if not i: print('NO WORKSHEET',n,[x for x in byname if n.lower()[:5] in x.lower()]); continue
    d=json.load(open(f'{S}/ws/{i}.json')); cs=d['info']['template']['controls']
    tabs={c['controlId']:c['controlName'] for c in cs if c['type']==52}
    print(f"===== {n} {i}  records:{d.get('count','?')}  fields:{len(cs)}")
    cs=sorted(cs,key=lambda c:(str(tabs.get(c.get('sectionId'),'')),c.get('row',0),c.get('col',0)))
    cur=None; line=[]
    for c in cs:
        if len(c['controlId'])<20: continue
        t=tabs.get(c.get('sectionId'),'')
        if c['type']==52: continue
        if t!=cur:
            if line: print('  '+' · '.join(line)); line=[]
            cur=t; print(f'[{t or "main"}]')
        if c['controlName'].startswith('ZZ obsolete'): continue
        fp=c.get('fieldPermission') or '111'
        s=c['controlName']+':'+T.get(c['type'],str(c['type']))
        if c['type']==22: s='## '+c['controlName']
        if c['type'] in (29,34,51): s+='>'+byid.get(c.get('dataSource'),'?')+('*' if c.get('enumDefault')==2 or c['type']==34 else '')
        if c['type']==30:
            sc=c.get('sourceControl') or {}; s+='('+T.get(c.get('sourceControlType') or sc.get('type'),'?')+')'
        if c['type'] in (6,8,31,37,53): s+=f"/{c.get('dot')}"
        o=[x['value'] for x in (c.get('options') or []) if not x.get('isDeleted')]
        if o: s+='{'+' | '.join(o if '--o' in flags else o[:12])+('' if len(o)<=12 or '--o' in flags else f' +{len(o)-12}')+'}'
        if c.get('attribute')==1: s+=' TITLE'
        if c.get('required'): s+='!'
        if fp[0]=='0': s+=' (h)'
        line.append(s)
    if line: print('  '+' · '.join(line))
    names_={c['controlId']:c['controlName'] for c in cs}
    if '--v' in flags:
        vs=d.get('views') or d['info'].get('views') or []
        for v in vs:
            cols=v.get('displayControls') or v.get('showControls') or []
            print(f"  VIEW {v['name']} type{v.get('viewType')} : "+', '.join(names_.get(x,x) for x in cols[:16]))
    if '--b' in flags: print('  BUTTONS '+' · '.join(b['name'] for b in d.get('btns',[])))
