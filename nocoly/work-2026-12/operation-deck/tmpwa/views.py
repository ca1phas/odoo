# views.py <worksheet>... : filters, sorts and columns of the views in words
import json,sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
menu=[m for m in json.load(open(S+'/menu.json')) if m['type']==0]; byname={}
for m in menu: byname.setdefault(m['name'],m['id'])
FT={1:'contains',2:'=',3:'starts',5:'not contains',6:'!=',7:'empty',8:'set',9:'?9',10:'?10',11:'between',13:'>',14:'>=',15:'<',16:'<=',24:'rel=',25:'rel!=',31:'date=',32:'date!=',33:'date>',34:'date>=',35:'date<',36:'date<=',51:'arr=',52:'arr!='}
for n in sys.argv[1:]:
    d=json.load(open(f"{S}/ws/{byname[n]}.json")); cs={c['controlId']:c for c in d['info']['template']['controls']}
    def cond(f):
        if f.get('groupFilters'): return '('+(' AND ' if f['groupFilters'][0].get('spliceType')==1 else ' OR ').join(cond(x) for x in f['groupFilters'])+')'
        c=cs.get(f.get('controlId')); nm=c['controlName'] if c else f.get('controlId'); o={x['key']:x['value'] for x in ((c or {}).get('options') or (((c or {}).get('sourceControl') or {}).get('options')) or [])}
        v=f.get('values') or ([f.get('value')] if f.get('value') not in (None,'') else []); v=[o.get(x,x) for x in v]
        v=[(json.loads(x).get('name') if isinstance(x,str) and x.startswith('{') and 'name' in x else x) for x in v]
        return f"{nm} {FT.get(f.get('filterType'),f.get('filterType'))} {v if v else ''}{'' if not f.get('dateRange') else ' dr'+str(f.get('dateRange'))}{' min'+str(f.get('minValue'))+' max'+str(f.get('maxValue')) if f.get('minValue') or f.get('maxValue') else ''}"
    print('=====',n)
    for v in (d.get('views') or d['info'].get('views') or []):
        fs=v.get('filters') or []; so=v.get('moreSort') or []
        print(' *',v['name'],'type',v.get('viewType'),'|',' ; '.join(cond(f)+('' if i==len(fs)-1 else (' AND' if f.get('spliceType')==1 else ' OR')) for i,f in enumerate(fs)),'| sort',[ (cs.get(s['controlId'],{}).get('controlName',s['controlId']),s.get('isAsc')) for s in so])
