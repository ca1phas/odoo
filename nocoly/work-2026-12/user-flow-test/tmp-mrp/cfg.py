import json,sys,os,re
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
names={};opts={}
for f in os.listdir(f'{R}/snap/ws'):
    d=json.load(open(f'{R}/snap/ws/{f}'))
    for c in d['info']['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[o['key']]=o['value']
FT={1:'contains',2:'is',3:'starts',4:'ends',5:'!contains',6:'is not',7:'empty',8:'not empty',11:'between',13:'>',14:'>=',15:'<',16:'<=',17:'date=',24:'rel is',25:'rel !is',26:'rel contains',51:'eqAny',28:'eqAny',29:'neAny',33:'date>',37:'x37'}
def fl(fs):
    out=[]
    for f in fs or []:
        if f.get('groupFilters'): out.append('('+fl(f['groupFilters'])+')'); sp=f.get('spliceType'); out.append('AND' if sp==1 else 'OR'); continue
        v=f.get('values') or f.get('value') or ''
        if isinstance(v,list): v=[opts.get(x,x) if isinstance(x,str) else x for x in v]
        if f.get('dynamicSource'): v='dyn:'+','.join(names.get(x.get('cid'),x.get('cid') or '')+('@'+names.get(x.get('rcid'),x.get('rcid')) if x.get('rcid') else '') for x in f['dynamicSource'])
        if f.get('minValue') or f.get('maxValue'): v=str(v)+f" [{f.get('minValue')}..{f.get('maxValue')}]"
        if f.get('advancedSetting') and f['advancedSetting'].get('min'): pass
        out.append(f"{names.get(f['controlId'],f['controlId'])} {FT.get(f['filterType'],f['filterType'])} {v}"); out.append('AND' if f.get('spliceType')==1 else 'OR')
    return ' '.join(out[:-1])
if __name__=='__main__':
    for ws in sys.argv[1:]:
        d=json.load(open(f'{R}/snap/ws/{ws}.json')); info=d['info']
        print('=====',info['name'],ws)
        for b in d['btns']:
            print('BTN',b['name'],'| show',b['showType'],'| when',fl(b['filters']),'| views','all' if b['isAllView'] else [v for v in b['displayViews']],'| confirm',b.get('enableConfirm'),b.get('confirmMsg'),'| click',b['clickType'],'| write',[ (names.get(w['controlId'],w['controlId']),w.get('type')) for w in b['writeControls']],'| batch',b.get('isBatch'),'|',b.get('desc'))
