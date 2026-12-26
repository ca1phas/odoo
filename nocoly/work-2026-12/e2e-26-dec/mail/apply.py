"""The look of the emails of EMS.   python3 mail/apply.py <name ...|all> [--publish]      names: mails.py, keys of M
Without --publish: tried as a draft, compared, thrown away. An email that has no look step yet gets one in front of it; one that has gets the
present code of design.js + its own part. Only the look step and the content of the email step may differ, else it stops. Nothing is ever sent."""
import sys,json,os; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/mail','/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
from hap_cli.core import flow_node as _fn
import fixlib, mails
M=mails.M; WHAT='Its email goes out as a designed email, like the quotation: heading, key facts, button, signature, footer (Travis, 26 Dec 2026)'
def raw(wf,nid,t): d=_fn.get_node_detail(s,wf,nid,t); return d.get('data',d)
def unknown(d,texts):                       # variables whose type HAP does not know: publishing would fail (warningType 200)
    fm=d.get('formulaMap') or {}; return [x for t in texts for x in re.findall(r'\$([0-9a-f]{24}-\w+)\$',re.sub(r'#\{([0-9a-f]{24})\.(\w+)\}',r'$\1-\2$',t or '')) if not (fm.get(x) or {}).get('type')]
def rest(d): d=json.loads(json.dumps(fixlib._canon(fixlib._clean(d)))); d['fields']=[x for x in d.get('fields') or [] if x.get('fieldId')!='content']; return d
def one(wf,keys,publish):
    f=Flow(wf,'MAIL-DESIGN',lane='mail'); may=[]
    try:
        for k in keys:
            m=M[k]; c=mails.code(m); nid=next((i for i,r in f.nodes.items() if r['name']==m['step'] and r['type']==CODE),None); data=[dict(name=n,value=x,type=None,nodeId='') for n,x in (m.get('inputs') or {}).items()]
            if nid is None:
                if 'after' not in m: raise Stop(f'{k}: no look step, and not one of mine to add')
                nid=f.add(m['after'],CODE,m['step'],dict(actionId='102',code=c,inputDatas=data),action='102'); f.results(nid,{n:(x if '$' not in x else '') for n,x in m['inputs'].items()})
                def ch(d,nid=nid):
                    for x in d['fields']:
                        if x['fieldId']=='content': x['fieldValue']=f'${nid}-html$'; x['isRichText']=True
                f.set(m['mail'],ch); may+=[m['step'],f.nodes[m['mail']]['name']]
            else:
                old={i['name']:i['value'] for i in f.det[nid].get('inputDatas') or []}; same=not data or old=={d['name']:d['value'] for d in data}
                if f.code(nid)==c and same: say(f'  {k}: up to date')
                else: f.set(nid,dict(code=c,**({} if same else dict(inputDatas=data)))); f.results(nid,{n:(x if '$' not in x else '') for n,x in old.items()}); may.append(m['step'])
            # checks
            if f.code(nid)!=c: raise Stop(f'{k}: the code was not stored whole')
            L=raw(wf,nid,CODE); u=unknown(L,[i['value'] for i in L['inputDatas']])
            if u: raise Stop(f'{k}: HAP does not know '+', '.join(next((n for n,x in (m.get('inputs') or {}).items() if y in x),y) for y in u))
            if '--types' in sys.argv: say('  types',{n:(L['formulaMap'].get(x.strip('$')) or {}).get('type') for n,x in (m.get('inputs') or {}).items() if '$' in x})
            E=raw(wf,m['mail'],11); con=[x for x in E['fields'] if x['fieldId']=='content'][0]
            if con['fieldValue'].strip() not in (f'${nid}-html$',f'#{{{nid}.html}}') or not con.get('isRichText') or unknown(E,[con['fieldValue']]): raise Stop(f'{k}: the content of the email step is not the look step')
            if rest(E)!=rest(f.before[m['mail']]): raise Stop(f'{k}: something else of the email step changed: '+str(fixlib._keys(rest(f.before[m["mail"]]),rest(E)))[:500])
            ids=[r['id'] for r in f.rows]; dep={r['id']:r['depth'] for r in f.rows}
            if ids.index(m['mail'])!=ids.index(nid)+1 or dep[nid]!=dep[m['mail']]: raise Stop(f'{k}: the look step does not stand right in front of the email')
        if not may: f.drop(); return
        d=f.diff(quiet=True); say('  differs:',json.dumps({a:b[:4] for a,b in d.items()},ensure_ascii=False)[:420])
        if publish: f.publish(may,WHAT)
        else: f.drop()
    except BaseException as e:
        say('  STOPPED',f.info['name'],'|',(str(e) or repr(e))[:600])
        try: f.drop()
        except Exception as x: say('  drop:',repr(x)[:200])
        raise SystemExit(1) if not isinstance(e,Stop) else e
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if not a.startswith('--')]; names=list(M) if names==['all'] else names; W={}
    for k in names: W.setdefault(M[k]['wf'],[]).append(k)
    bad=[]
    for wf,keys in W.items():
        say('##',*keys)
        try: one(wf,keys,'--publish' in sys.argv)
        except Stop as e: bad.append((keys,str(e)[:200]))
    say('done:',len(W)-len(bad),'of',len(W),'workflows',*(['| not:',bad] if bad else []))
