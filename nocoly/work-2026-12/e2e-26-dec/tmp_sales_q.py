import json,sys
def ws(i): return json.load(open(f'snap/ws/{i}.json'))
def cs(d): i=d['info']; return (i.get('template') or {}).get('controls') or []
ids={}
import glob
for p in glob.glob('snap/ws/*.json'):
    d=json.load(open(p)); ids[d['menu']['name']]=d['menu']['id']
def ctl(w,n):
    C=cs(ws(ids[w])); by={x['controlId']:x for x in C}
    for x in C:
        if x['controlName']==n or x['controlId']==n: yield x,by
def names(s,by):
    import re
    return re.sub(r'\$?([0-9a-f]{24})\$?',lambda m:'{'+by[m[1]]['controlName']+'}' if m[1] in by else m[1],s)
if __name__=='__main__':
    w=sys.argv[1]
    for n in sys.argv[2:]:
        for x,by in ctl(w,n):
            a=x.get('advancedSetting') or {}
            print(n,'| type',x['type'],'| id',x['controlId'],'| alias',x.get('alias'),'| perm',x.get('fieldPermission'),'| req',x.get('required'),'| src',names(str(x.get('dataSource') or ''),by)[:300],'| dflt',names(str(a.get('defsource') or ''),by)[:300],'| fn',names(str(a.get('defaultfunc') or ''),by)[:600],'| opts',[o['value'] for o in x.get('options') or [] if not o.get('isDeleted')][:8])
