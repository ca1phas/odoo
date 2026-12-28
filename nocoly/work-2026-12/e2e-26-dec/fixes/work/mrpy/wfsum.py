"""wfsum.py <wid> [step word ...]   short detail of the steps: conditions, fields, inputs (read-only)"""
import sys, json, re, subprocess
t=subprocess.run(['./wf.py',sys.argv[1],'--detail'],capture_output=True,text=True,cwd='/tmp/claude-0/s/540252497051/scratchpad/uft').stdout.split('\n')
words=[w.lower() for w in sys.argv[2:]]; on=False
def val(v):
    if v.get('nodeName') or v.get('controlId'): return f"{v.get('nodeName','')}.{v.get('controlName') or v.get('controlId')}"
    x=v.get('value'); return x.get('value') if isinstance(x,dict) else str(x)
code=False
for l in t:
    m=re.match(r'(\s*)- (.*) \(([A-Z_]+)(, \d+)?\)\s*$',l)
    if m:
        on=not words or any(w in m.group(2).lower() for w in words); code=False
        if on: print(l.rstrip())
        continue
    if not on: continue
    q=l.strip()
    if q.startswith('code:'): code=True; print('      ',q[:200]); continue
    if q.startswith('{') and q.endswith('}'):
        try: d=json.loads(q)
        except Exception: print('      ?',q[:300]); continue
        code=False
        for f in d.get('filters') or ([{'conditions':d['conditions']}] if d.get('conditions') else []):
            print('       OR-GROUP')
            for g in f['conditions']:
                print('         AND('+' ; '.join(f"{c.get('filedValue')} [{c.get('conditionId')}] {' | '.join(val(v) for v in c.get('conditionValues') or [])}" for c in g)+')')
        for f in d.get('fields') or []:
            v=f.get('fieldValue') or (f"{f.get('nodeName')}.{f.get('fieldValueName') or ''}" if f.get('nodeName') else ('CLEAR' if f.get('isClear') else ''))
            if v: print('         =',f['fieldId'],':=',str(v)[:160])
        for f in d.get('inputDatas') or []: print('         in',f['name'],'=',str(f['value'])[:120])
        x={k:d.get(k) for k in('subProcessName','triggerName','triggerId','executeType','selectNodeId','sorts','executeAll','nextExecute') if d.get(k)}
        if x: print('        ',json.dumps(x,ensure_ascii=False)[:400])
    elif not code and q: print('      ',q[:200])
