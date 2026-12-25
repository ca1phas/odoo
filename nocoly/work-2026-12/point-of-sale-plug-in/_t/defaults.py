# every default of the sixteen worksheets that is not a plain fixed value, and the queries behind type 2
import sys, os, json
U='/tmp/claude-0/s/904649822862/scratchpad/uat'; sys.path.insert(0,U); os.chdir(U)
from hap_cli.core.session import Session
s=Session.load('nocoly')
out='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/ws'
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t'); import rules as R
for f in sorted(os.listdir(out)):
    if f.startswith('q_'): continue
    d=json.load(open(f'{out}/{f}')); cs=d['template']['controls']; rows=[]
    q=None
    for c in cs:
        a=c.get('advancedSetting') or {}
        if c['type'] in (30,31,32,33,37,53): continue
        fp=c.get('fieldPermission') or '111'
        ds=json.loads(a.get('defsource') or '[]')
        dyn=[x for x in ds if x.get('cid') or x.get('rcid') or x.get('isAsync')]
        if a.get('defaulttype')=='1' or dyn or a.get('defaulttype')=='2' or (ds and c['type'] in (15,16,26,27,29,34,46)):
            t='FUNC '+json.loads(a['defaultfunc']).get('expression','')[:200] if a.get('defaulttype')=='1' and a.get('defaultfunc') else 'QUERY '+json.loads(a['dynamicsrc'])['id'] if a.get('defaulttype')=='2' and a.get('dynamicsrc') else 'FROM '+str([(R.n_(x.get('rcid')) if x.get('rcid') else '',R.n_(x.get('cid')),str(x.get('staticValue'))[:80]) for x in ds])
            rows.append(f"   {c['controlName'][:36]:36} t{c['type']} {fp} {t}")
    qs=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':d['worksheetId']}); qs=qs.get('data',qs)
    json.dump(qs,open(f'{out}/../q_{f}','w'),ensure_ascii=False)
    print('==',f[:-5]); print('\n'.join(rows))
    for q in qs if isinstance(qs,list) else []:
        its=q.get('items') or []
        print(f"   query {q.get('id')} for {R.n_(q.get('controlId'))} ev={q.get('eventType')} src={q.get('sourceName')} IF {R.cond(its)[:260]} | cfg {[(R.n_(x.get('cid')),R.n_(x.get('subCid'))) for x in q.get('configs') or []]} more={q.get('moreType')} none={q.get('recordsNotFound')} n={q.get('queryCount')} sort={[(R.n_(x.get('controlId')),x.get('isAsc')) for x in q.get('moreSort') or []]}")
