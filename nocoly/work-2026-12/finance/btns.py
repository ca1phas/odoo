import json,os,sys
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws/'
names={};opts={}
for f in os.listdir(R):
    for c in json.load(open(R+f))['info']['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[(c['controlId'],o['key'])]=o['value']
FT={1:'contains',2:'is',3:'starts',4:'ends',5:'not contains',6:'is not',7:'EMPTY',8:'NOT EMPTY',11:'between',13:'>',14:'>=',15:'<',16:'<=',17:'date is',18:'date not',24:'rel is',25:'rel not',28:'rel empty?',33:'date >',34:'date <',37:'date >=',38:'<=date',51:'in',52:'not in'}
def cond(f):
    if f.get('isGroup') or f.get('groupFilters'):
        return '('+join(f.get('groupFilters') or [])+')'
    vals=[opts.get((f['controlId'],v),v) for v in (f.get('values') or [])]
    if not vals and f.get('value') not in (None,''): vals=[f['value']]
    dyn=[names.get(x.get('cid'),x.get('cid') or x.get('staticValue')) for x in (f.get('dynamicSource') or [])]
    return f"{names.get(f['controlId'],f['controlId'])} {FT.get(f['filterType'],f['filterType'])} {vals if vals else ''}{(' dyn '+str(dyn)) if dyn else ''}"
def join(l):
    out=''
    for i,f in enumerate(l):
        out+=cond(f)
        if i<len(l)-1: out+=' AND ' if f.get('spliceType')==1 else ' OR '
    return out
if __name__=='__main__':
    for q in sys.argv[1:]:
        for f in os.listdir(R):
            d=json.load(open(R+f))
            if d['info']['name']==q or f.startswith(q):
                print('####',d['info']['name'])
                for b in d['btns']:
                    wc=[ (names.get(w['controlId'],w['controlId']),w.get('type'),w.get('defsource','')[:60]) for w in b.get('writeControls') or []]
                    print('-',b['name'],'| shown when:',join(b.get('filters') or []) or 'always','| batch',b.get('isBatch'),'| confirm:',b.get('confirmMsg') if b.get('enableConfirm') or b.get('confirmMsg') else '','| form:',wc,'| rel:',names.get(b.get('addRelationControl') or b.get('addRelationControlId') or '',''),'|',(b.get('advancedSetting') or {}).get('tooltiptype',''))
