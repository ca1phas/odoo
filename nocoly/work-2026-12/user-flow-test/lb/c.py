"""compact reader of a workflow: python3 lb/c.py <id> [--code] [--grep word]"""
import json,sys,os,re,base64,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
s=Session.load('nocoly')
names={}
for f in os.listdir(f'{R}/snap/ws'):
    for c in json.load(open(f'{R}/snap/ws/{f}'))['info']['template']['controls']: names[c['controlId']]=c['controlName']
OPT={}
for f in os.listdir(f'{R}/snap/ws'):
    for c in json.load(open(f'{R}/snap/ws/{f}'))['info']['template']['controls']:
        for o in c.get('options') or []: OPT[o['key']]=o['value']
def N(i): return names.get(i,i)
def rd(t): return re.sub(r'\b[0-9a-f]{24}\b',lambda m:names.get(m.group(),m.group()),re.sub(r'\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b',lambda m:'«'+OPT[m.group()]+'»' if m.group() in OPT else m.group(),str(t)))
def main(w,code=False,detail=True):
    st=fn.get_nodes(s,w); rows=[r for r in fn.summarize_flow_nodes(st,w)['nodes'] if not r.get('detached')]
    nn={r['id']:r['name'] for r in rows}
    def one(r):
        for k in range(4):
            try: d=fn.get_node_detail(s,w,r['id'],r['type']); return d.get('data',d)
            except Exception as e: err=e
        return {'unreadable':str(err)}
    with cf.ThreadPoolExecutor(8) as ex: ds=list(ex.map(one,rows))
    def ref(t):
        def f(m): 
            return '{'+nn.get(m.group(1),{'5d39140d381d42d20db0c4da':'System'}.get(m.group(1),m.group(1)))+'.'+N(m.group(2))+'}'
        return rd(re.sub(r'\$([0-9a-f]{24})-([\w]+)\$',f,str(t)))
    def cv(v):
        if v.get('nodeId') : return '{'+(nn.get(v['nodeId']) or v.get('nodeName') or v['nodeId'])+'.'+N(v.get('controlId') or '')+'}'
        x=v.get('value')
        if isinstance(x,dict): return x.get('value') or str(x)
        return ref(x)
    def cond(cs):
        out=[]
        for g in cs or []:
            out.append(' AND '.join(f"{(nn.get(c.get('nodeId')) or '')+'.' if c.get('nodeId') else ''}{N(c.get('filedId'))} #{c.get('conditionId')}(t{c.get('filedTypeId')}) {'/'.join(cv(v) for v in c.get('conditionValues') or [])}" for c in g))
        return ' OR '.join('['+o+']' for o in out)
    print('=====',st.get('name') if isinstance(st,dict) else '',w)
    for r,d in zip(rows,ds):
        ind='  '*(r['depth']+1)
        print(f"{ind}- {r['name']!r} <{r['id'][-6:]}> {r['type_name']}{' '+str(r['action']) if r.get('action') else ''}"+(f" on {N(d.get('appId')) if d.get('appId') in names else (d.get('appName') or d.get('appId') or '')}" if d.get('appId') else '')+(f" sel={nn.get(d.get('selectNodeId'),d.get('selectNodeId'))}" if d.get('selectNodeId') else '')+(f" exec={d.get('executeType')}" if d.get('executeType') else '')+(f" num={d.get('numberFieldValue',{}).get('fieldValue') if isinstance(d.get('numberFieldValue'),dict) else d.get('numberFieldValue')}" if d.get('numberFieldValue') else '')+(f" SUB={d.get('subProcessName')} {d.get('subProcessId')} next={d.get('nextExecute')}" if d.get('subProcessId') else '')+(f" execute={d.get('execute')}" if 'execute' in d and d.get('execute') else ''))
        if d.get('conditions'): print(ind+'    IF',cond(d['conditions']))
        if d.get('operateCondition'): print(ind+'    START IF',cond(d['operateCondition']))
        for f in d.get('filters') or []: print(ind+'    WHERE',cond(f.get('conditions')))
        if d.get('sorts'): print(ind+'    SORT',[(N(x.get('controlId')),x.get('isAsc')) for x in d['sorts']])
        for f in d.get('fields') or []:
            v=f.get('fieldValue'); 
            if f.get('nodeId') or f.get('fieldValueId'): v='{'+(nn.get(f.get('nodeId')) or f.get('nodeName') or '')+'.'+N(f.get('fieldValueId') or '')+'}'
            print(ind+f"    SET {N(f.get('fieldId'))} = {ref(v)}{' CLEAR' if f.get('isClear') else ''}")
        if d.get('sendContent'): print(ind+'    SAYS',ref(d['sendContent']))
        if d.get('code') and r['type']==14:
            try: c=base64.b64decode(d['code']).decode()
            except Exception: c=d['code']
            print(ind+'    IN', {i['name']:ref(i['value']) for i in d.get('inputDatas') or []})
            if code: print('\n'.join(ind+'    | '+l for l in c.split('\n')))
            else: print(ind+f'    code {len(c)} chars')
        if d.get('formulaValue'): print(ind+'    FORMULA',ref(d['formulaValue']))
        if d.get('unreadable'): print(ind+'    UNREADABLE',d['unreadable'])
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')]
    for w in a: main(w,'--code' in sys.argv)
