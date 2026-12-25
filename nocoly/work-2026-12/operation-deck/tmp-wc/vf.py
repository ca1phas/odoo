# full filters of views: python3 vf.py "Tasks" "All Tasks" ["Late Tasks"]
import json, sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
menu={m['name']:m['id'] for m in json.load(open(S+'menu.json')) if m['type']==0}
d=json.load(open(S+'ws/'+menu[sys.argv[1]]+'.json')); cs=d['info']['template']['controls']; by={c['controlId']:c for c in cs}
def one(x):
    c=by.get(x.get('controlId'),{}); op=c.get('options') or []; vals=x.get('values') or [x.get('value')]
    def nm(y):
        for o in op:
            if o['key']==y: return o['value']
        return 'me' if 'user-self' in str(y) else str(y)[:30]
    return f"{c.get('controlName',x.get('controlId'))} {x.get('filterType')} {[nm(y) for y in vals if y]}" + (f" dr{x.get('dateRange')}" if x.get('dateRange') else '')
def walk(l):
    out=''
    for i,x in enumerate(l or []):
        s='('+walk(x['groupFilters'])+')' if x.get('groupFilters') else one(x)
        out+=(s if i==0 else (' OR ' if l[i-1].get('spliceType')==2 else ' AND ')+s)
    return out
for v in d['info'].get('views'):
    if len(sys.argv)<3 or v['name'] in sys.argv[2:]:
        s=[(by.get(q['controlId'],{}).get('controlName'),'asc' if q.get('isAsc') else 'desc') for q in (v.get('moreSort') or [])] or [(by.get(v.get('sortCid'),{}).get('controlName'),v.get('sortType'))]
        print('*',v['name'],'type',v['viewType'],'sort',s,'\n   ',walk(v.get('filters')))
