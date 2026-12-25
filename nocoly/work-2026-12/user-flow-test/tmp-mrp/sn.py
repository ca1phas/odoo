# sn.py <wf> [step part ...]: compact settings of steps from the local copy (tree when no step)
import json,sys; L=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/live.json'))
w=L[sys.argv[1]]
def cv(v):
    if not isinstance(v,dict): return v
    if v.get('nodeId') or v.get('controlId'): return f"<{(v.get('nodeName') or '')}.{v.get('controlName') or v.get('controlId')}>"
    x=v.get('value'); return x.get('value') if isinstance(x,dict) else x
def cond(c): return f"{c.get('nodeName')}.{c.get('filedValue')}[{c.get('filedTypeId')}] #{c.get('conditionId')} {[cv(v) for v in c.get('conditionValues') or []]}"
def fld(f): return f"{f.get('fieldId')}={f.get('fieldValue') or ''}{('<'+(f.get('nodeName') or '')+'.'+(f.get('fieldValueName') or 'record')+'>') if f.get('nodeId') else ''}{'CLEAR' if f.get('isClear') else ''}{'+'+str(f.get('addType')) if f.get('addType') else ''}"
for n in w['nodes']:
    if len(sys.argv)==2: print('  '*n['depth']+n['name'],n['type'],n['action'],n['id']); continue
    if any(a.lower() in n['name'].lower() or a==n['id'] for a in sys.argv[2:]):
        d=n['d']; print('##',n['name'],n['type'],n['action'],n['id'],'app',d.get('appId'),'sel',d.get('selectNodeId'),'exec',d.get('executeType'))
        for g in d.get('filters') or []: print('   filter',g.get('spliceType'),[[cond(c) for c in a] for a in g['conditions']])
        for a in d.get('operateCondition') or d.get('conditions') or []: 
            if isinstance(a,list): print('   and',[cond(c) for c in a])
        for f in d.get('fields') or []: print('   set',fld(f))
        for x in d.get('sorts') or []: print('   sort',x.get('controlName') or x.get('controlId'),x.get('isAsc'))
        if d.get('code'): print(d['code'])
        for x in d.get('inputDatas') or []: print('   in',x['name'],'=',x['value'])
        if d.get('sendContent'): print('   text',d['sendContent'])
        if d.get('subProcessId'): print('   calls',d['subProcessId'],d['subProcessName'],'next',d.get('nextExecute'))
        if n['type']==0: print('   start',{k:d.get(k) for k in('triggerId','assignFieldIds','operateCondition','returns')})
