"""readable dump of buttons, rules, switches of the module's worksheets (read-only, from snapshot)"""
import json,sys,os
U='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
FT={1:'contains',2:'is',3:'starts with',4:'ends with',5:'does not contain',6:'is not',7:'is empty',8:'is not empty',11:'between',12:'not between',13:'>',14:'>=',15:'<',16:'<=',17:'date is',18:'date is not',24:'in',25:'not in',26:'contains(rel)',27:'not contains',28:'all in',29:'is(rel)',30:'not(rel)',31:'between',33:'date after',34:'date on/after',35:'date before',36:'date on/before',37:'date equal field',38:'>= ?',51:'is',52:'is not'}
names={}; opts={}
for f in os.listdir(U+'/ws'):
    d=json.load(open(f'{U}/ws/{f}'))
    for c in d['info']['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[o['key']]=o['value']
def val(v):
    try:
        j=json.loads(v) if isinstance(v,str) else v
        if isinstance(j,dict): return j.get('name') or j.get('value') or j.get('id') or str(j)[:80]
        return str(j)
    except Exception: return opts.get(v,v)
def cond(fs):
    out=[]
    for f in fs or []:
        if f.get('groupFilters'):
            out.append('('+cond(f['groupFilters'])+')'); sp=f.get('spliceType')
        else:
            n=names.get(f.get('controlId'),f.get('controlId'))
            vs=[opts.get(v,val(v)) for v in (f.get('values') or [])]
            ds=[names.get(x.get('cid'),x.get('cid') or x.get('staticValue')) for x in (f.get('dynamicSource') or [])]
            t=f.get('filterType'); out.append(f"{n} {FT.get(t,t)} {vs if vs else ''}{' field:'+str(ds) if ds else ''}{' date:'+str(f.get('dateRange')) if f.get('dateRange') else ''}{' min '+str(f['minValue']) if f.get('minValue') else ''}{' v='+str(f['value']) if f.get('value') else ''}")
            sp=f.get('spliceType')
        out.append(' AND ' if sp==1 else ' OR ')
    return ''.join(out[:-1])
IT={1:'show',2:'hide',3:'editable',4:'readonly',5:'required',6:'error',7:'lock'}
def main(ids):
    for i in ids:
        d=json.load(open(f'{U}/ws/{i}.json')); inf=d['info']
        print('\n##',inf['name'],i,'records',inf.get('count'),'allowAdd',inf.get('allowAdd'))
        print('  switches off:',[ (s.get('type'),s.get('state')) for s in inf.get('switches') or [] if not s.get('state')])
        for b in d['btns'] or []:
            print('  BTN',b['name'],'| showType',b.get('showType'),'| when:',cond(b.get('filters')),'| click',b.get('clickType'),'confirm:',(b.get('confirmMsg') or '')[:200],'| allview',b.get('isAllView'),b.get('displayViews'),'| batch',b.get('isBatch'),'| wf',b.get('workflowId'))
        for r in inf.get('rules') or []:
            its=[]
            for it in r.get('ruleItems') or []:
                its.append(f"{IT.get(it.get('type'),it.get('type'))} {[names.get(c.get('controlId'),c.get('controlId'))+(' > '+str([names.get(x,x) for x in c.get('childControlIds')]) if c.get('childControlIds') else '') for c in it.get('controls') or []]} {it.get('message') or ''}")
            print('  RULE',r['name'],'[off]' if r.get('disabled') else '','| type',r.get('type'),'check',r.get('checkType'),'| when:',cond(r.get('filters')),'| then:',' ; '.join(its))
main(sys.argv[1:])
