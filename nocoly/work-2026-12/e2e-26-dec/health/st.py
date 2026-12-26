#!/usr/bin/env python3
"""Steps of a workflow from the dump, short.  st.py <end of the id>[@live] [tree] [part of a step name;another part] [code]     tree = all steps in order with what they write and search; @live = read it now"""
import sys,re,json,os
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); sys.path.insert(0,R); import lost,lost2,glob
from lost import FN,WSD
OPT={}
for p in glob.glob(WSD):
    for c in json.load(open(p))['info']['template']['controls']:
        for o in c.get('options') or []: OPT[o['key']]=o['value']
def rd(t,N):
    t=str(t); t=re.sub(r'\$([0-9a-f]{24})-(\w+)\$|#\{([0-9a-f]{24})\.(\w+)\}',lambda m:'{'+str((N.get(m.group(1) or m.group(3)) or {}).get('name') or 'param' if (m.group(1) or m.group(3))!=lost2.PARAM else 'param')[:22]+' › '+(FN[m.group(2) or m.group(4)][1] if (m.group(2) or m.group(4)) in FN else (m.group(2) or m.group(4)))+'}',t)
    t=re.sub(r'\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b',lambda m:'“'+OPT.get(m.group(),m.group()[:8])+'”',t); return re.sub(r'\b[0-9a-f]{24}\b',lambda m:FN[m.group()][1] if m.group() in FN else ('«'+str(N[m.group()].get('name'))+'»' if m.group() in N else m.group()[-5:]),t)
def ref(n,c,N): return '{'+str((N.get(n) or {}).get('name') or ('param' if n==lost2.PARAM else n[-5:]))[:24]+' › '+(FN[c][1] if c in FN else str(c))+'}'
def fld(f,N):
    a=FN.get(f['fieldId'],('',f['fieldId']))[1]
    if f.get('isClear'): return a+' := EMPTY'
    if f.get('fieldValue') not in (None,''): return a+' := '+rd(f['fieldValue'],N)[:160]
    if f.get('nodeId'): return a+' := '+ref(f['nodeId'],f.get('fieldValueId'),N)
    return a
def cond(x,N,own=''):
    out=[]
    for f in (x.get('filters') or x.get('operateCondition') or x.get('conditions') or []):
        gs=f.get('conditions') if isinstance(f,dict) and 'conditions' in f else [f] if isinstance(f,list) else []
        for g in gs or []:
            for c in (g if isinstance(g,list) else [g]):
                if not isinstance(c,dict): continue
                v=[rd(y.get('value'),N) if y.get('value') not in (None,'') and not isinstance(y.get('value'),dict) else (ref(y['nodeId'],y.get('controlId'),N) if y.get('nodeId') else (y['value'].get('value') if isinstance(y.get('value'),dict) else '')) for y in c.get('conditionValues') or []]
                out.append((ref(c['nodeId'],c.get('filedId'),N) if c.get('nodeId') and c['nodeId']!=own else FN.get(c.get('filedId'),('',str(c.get('filedId'))))[1])+' ?'+str(c.get('conditionId'))+' '+','.join(map(str,v))[:110])
            out.append('OR')
    return ' & '.join(out).replace(' & OR','  OR').rstrip('OR ').strip()
def line(o,i,full=False):
    v,x=o.N[i],o.D.get(i,{}); t=v.get('typeId') or 0; a=v.get('actionId') or ''; s=[]
    if x.get('selectNodeId') or v.get('selectNodeId'): s.append('on «'+str((o.N.get(x.get('selectNodeId') or v.get('selectNodeId')) or {}).get('name'))+'»')
    if t in (6,7,13,0,9) and (x.get('appId') or v.get('appId')) in lost.WS: s.append('['+lost.WS[x.get('appId') or v.get('appId')]+']')
    if t==13: s.append('AT ONCE' if x.get('execute') else 'EACH USE')
    c=cond(x,o.N,i)
    if c: s.append('IF '+c)
    if t in (6,13,7,16,29,1001) and x.get('fields'): s.append('; '.join(fld(f,o.N) for f in x['fields']))
    if t==0 and x.get('assignFieldIds'): s.append('fields: '+', '.join(FN.get(f,('',f))[1] for f in x['assignFieldIds'])+' trigger '+str(x.get('triggerId')))
    if t in (16,29): s.append('-> '+str(x.get('subProcessName'))+' '+str(x.get('subProcessId'))[-5:]+(' WAITED' if x.get('nextExecute') else ' not waited'))
    if t in (5,17,27,10,11): s.append(json.dumps(rd(' ## '.join(str(x.get(k)) for k in('title','sendContent','content') if x.get(k)),o.N),ensure_ascii=False)); s.append('to '+rd(json.dumps([{k:z for k,z in y.items() if k in('entityName','controlName','roleName','nodeName','controlId','nodeId') and z} for y in x.get('accounts') or []],ensure_ascii=False),o.N)[:260])
    if t==18: s.append('file '+rd(x.get('fileName'),o.N)+' pdf '+str(x.get('pdf'))+' tpl '+json.dumps(x.get('wpsConfig'),ensure_ascii=False)[:160])
    if t==9: s.append(rd(x.get('formulaValue') or '',o.N)+' '+str(x.get('reportType') or '')+' '+(FN[x['reportControlId']][1] if x.get('reportControlId') in FN else ''))
    if t==14:
        s.append('in: '+'; '.join(str(q.get('name'))+'='+rd(q.get('value'),o.N) for q in x.get('inputDatas') or []))
        if full: s.append('\n'+str(x.get('code')))
    return f"{i[-4:]} t{t}/{a} «{v.get('name')}» "+' | '.join(z for z in s if z)
def get(k):
    live=k.endswith('@live'); k=k.replace('@live',''); fs=[p for p in glob.glob(f'{R}/health/wfd/*{k}.json')]
    if live:
        import dump_wf as dw; w=k if len(k)==24 else os.path.basename(fs[0])[:-5]; p=f'{R}/health/wfd/{w}.json'; b=p+'.old'
        if os.path.exists(p): os.rename(p,b)
        dw.one({'id':w,'name':(lost.IDX.get(w) or {}).get('name') or lost2.WI.get(w,{}).get('name')}); 
        if os.path.exists(b): os.remove(b) if os.path.exists(p) else os.rename(b,p)
        fs=[p]
    return lost2.load(fs[0])
if __name__=='__main__':
    a=sys.argv[1:]; w=''
    for k in a[0].split(','):
        o=get(k); wi=lost2.WI.get(o.id,{}); print(f"=== {o.id} {wi.get('ws')} › {o.name} [{wi.get('kind')}, {'on' if wi.get('on') else 'OFF'}, {wi.get('owner')}, {wi.get('modified')}]"); pats=[q.lower() for q in ' '.join(x for x in a[1:] if x not in('tree','code')).split(';') if q.strip()]; cut=int(os.environ.get('CUT','420'))
        for i,p in o.O:
            l=line(o,i,'code' in a)
            if 'tree' in a or any(q.strip() in str(o.N[i].get('name')).lower() for q in pats): print('  '*len(p)+l[:cut if 'code' not in a else 9000])
