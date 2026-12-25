import json,sys,os
out='/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/ws'
names={}; opts={}
for f in os.listdir(out):
    d=json.load(open(f'{out}/{f}'))
    for c in d['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[o['key']]=o['value']
        for r in c.get('relationControls') or []:
            names.setdefault(r['controlId'],r['controlName'])
            for o in r.get('options') or []: opts.setdefault(o['key'],o['value'])
OP={1:'contains',2:'=',3:'starts',4:'ends',5:'!contains',6:'!=',7:'empty',8:'filled',9:'like',10:'!like',11:'between',12:'!between',13:'>',14:'>=',15:'<',16:'<=',17:'date=',18:'date!=',24:'rel=',25:'rel!=',26:'relhas',27:'relhasnot',33:'d>',34:'d>=',35:'d<',36:'d<=',51:'opt=',52:'opt!='}
IT={1:'SHOW',2:'HIDE',3:'EDIT',4:'READONLY',5:'REQUIRE',6:'ERROR',7:'LOCK'}
n_=lambda i:names.get(i,i)
def cond(l):
    s=''
    for i,x in enumerate(l or []):
        if x.get('isGroup') or (not x.get('controlId') and x.get('groupFilters')): t='('+cond(x['groupFilters'])+')'
        else:
            v=[opts.get(v,v) for v in (x.get('values') or [])] or ([x.get('value')] if x.get('value') not in (None,'') else [])
            dy=[(n_(y.get('rcid')) + '>' if y.get('rcid') else '')+n_(y.get('cid')) for y in x.get('dynamicSource') or []]
            t=f"{n_(x['controlId'])}[t{x['dataType']}] {OP.get(x['filterType'],x['filterType'])} {v if v else ''}{dy if dy else ''}{' er%s'%x['emptyRule'] if x.get('emptyRule') else ''}"
        s+=t+(' AND ' if x.get('spliceType')==1 else ' OR ' if i<len(l)-1 else '') if i<len(l)-1 else t
    return s
if __name__=='__main__':
    for n in sys.argv[1:]:
        d=json.load(open(f'{out}/{n}.json')); print('\n==',n)
        for r in d.get('rules') or []:
            items='; '.join(IT.get(i['type'],str(i['type']))+' '+(','.join(n_(c['controlId']) for c in i.get('controls') or []) or 'ALL')[:200]+(' «'+(i.get('message') or '')[:110]+'»' if i['type']==6 else '') for i in r['ruleItems'])
            print(f"  {'OFF ' if r.get('disabled') else ''}{r['name'][:60]} | type{r.get('type')} check{r.get('checkType')} hint{r.get('hintType')} | IF {cond(r['filters'])[:420]} | {items}")
