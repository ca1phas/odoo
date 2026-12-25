import json,sys,os
out='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/ws'
names=sys.argv[1:] or sorted(f[:-5] for f in os.listdir(out))
SYS={'rowid','ownerid','caid','ctime','utime','uaid','wfname','wfcuaids','wfcaid','wfctime','wfrtime','wfcotime','wfdtime','wfftime','wfstatus','daid','autoid','sharerange'}
for n in names:
    d=json.load(open(f'{out}/{n}.json')); cs=d['template']['controls']; nm={c['controlId']:c['controlName'] for c in cs}
    print('\n==',n)
    for c in sorted(cs,key=lambda c:(c['row'],c['col'])):
        if c['controlId'] in SYS or len(c['controlId'])!=24: continue
        a=c.get('advancedSetting') or {}
        bits=[]
        if c.get('required'): bits.append('REQ')
        if c.get('default') not in (None,'','[]'): bits.append('default='+str(c['default'])[:60])
        for k in ('defsource','defaulttype','defaultfunc','dynamicsrc','filters','resultfilters','unique','min','max','checkrange','allowadd','allowcancel','limitedit','datamask','defaultvalue','chooseshow','choosecontrols','ddset'):
            v=a.get(k)
            if v not in (None,'','[]','0'): bits.append(f'{k}={str(v)[:330]}')
        if c.get('unique'): bits.append('UNIQUE')
        if c.get('noticeFlag'): bits.append('notice')
        fp=c.get('fieldPermission') or '111'
        if bits or fp!='111': print(f"  {c['controlName'][:34]:34} t{c['type']:<3} {fp} {c.get('controlPermissions')} {c['controlId'][-6:]}",' | '.join(bits))
