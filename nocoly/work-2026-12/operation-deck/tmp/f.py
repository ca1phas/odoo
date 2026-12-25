import json,sys
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
m=json.load(open(R+'menu.json')); ids={x['name']:x['id'] for x in m if x['type']==0}; nm={x['id']:x['name'] for x in m}
def show(n, full=True):
    w=json.load(open(R+'ws/%s.json'%ids[n])); i=w['info']; cs=i['template']['controls']; by={c['controlId']:c for c in cs}
    print('##',n,ids[n],'rows',i['count'],'fields',len(cs))
    sec={}
    for c in cs: sec.setdefault(c.get('sectionId') or '',[]).append(c)
    def line(c):
        t=c['type']; s=c['controlName']+'('+str(t)
        if t in(29,34): s+='>'+nm.get(c['dataSource'],'?')+('*' if c['enumDefault']==2 else '')
        if t==30:
            p=by.get((c.get('dataSource') or '').strip('$')); s+='<'+(p['controlName'] if p else '?')
        s+=')'
        fp=c.get('fieldPermission') or '111'
        if fp[0]=='0': s+='h'
        elif fp[1]=='0': s+='r'
        if c.get('required'): s+='*'
        if t in(9,10,11): s+='['+'/'.join(o['value'] for o in c['options'] if not o.get('isDeleted'))[:170]+']'
        return s
    for k in [None]:
        for c in sorted(sec.get('',[]),key=lambda c:(c['row'],c['col'])):
            if c['type']==52:
                print(' [TAB]',c['controlName'],':',' · '.join(line(x) for x in sorted(sec.get(c['controlId'],[]),key=lambda c:(c['row'],c['col']))))
            elif full: print('  '+line(c),end=' ·')
        print()
    print(' VIEWS',[(v['name'],v['viewType']) for v in i['views']])
    print(' BTNS',[(b['name'],b['clickType'],len(b.get('writeControls') or []),b.get('writeObject'),b.get('writeType'),b.get('showType')) for b in w['btns']])
for n in sys.argv[1:]: show(n)
