import json,re
d='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/'
a=json.load(open(d+'win.json')); b=json.load(open(d+'norm.json'))
f=lambda v:re.sub(r'\s+',' ',str(v if v is not None else '')).strip()
f2=lambda v:{'true':'on','True':'on','False':'off','':'off'}.get(f(v),f(v))
for ws,w in a.items():
    n=b.get(ws) or b.get({'Printers':'POS Printers'}.get(ws,ws))
    if n is None: print('==',ws,'(normal form not read)'); continue
    w={x['name']:x for x in w if x.get('name')}; n={x['name']:x for x in n}
    print('==',ws)
    for k in w:
        if k not in n: print('   only here:',k,w[k].get('value')); continue
        x,y=w[k],n[k]; vx,vy=f(x['value']),f(y['value'])
        if vx!=vy and not (vx in('on','off') and f2(vy)==vx): print('   value  ',k,'| here',repr(vx),'| normal',repr(vy)[:90])
        if x['must']!=y['must']: print('   must   ',k,'| here',x['must'],'| normal',y['must'])
        if bool(x.get('locked'))!=y['locked']: print('   locked ',k,'| here',bool(x.get('locked')),'| normal',y['locked'])
    print('   only on the normal form:',', '.join(k+('*' if n[k]['must'] else '')+(' (read only)' if n[k]['locked'] else '') for k in n if k not in w) or '-')
