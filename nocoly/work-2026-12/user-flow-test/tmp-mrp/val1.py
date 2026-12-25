import sys,json; sys.path.insert(0,'.')
from fixlib import *
import glob
def slim(d):
    keep={}
    for k,v in d.items():
        if v in (None,'',[],{},False) or k in ('flowNodeList','controls','flowIds','appList','relationControls','fieldsMap','nodeAppList','formulaMap','code','desc'): continue
        keep[k]=v
    return keep
b=lambda i: json.load(open(sorted(glob.glob(f'fixes/backup/{i}.*.json'))[-1]))
import base64
def show(i,steps):
    B=b(i)
    for r in B['details']:
        d=B['details'][r]
        nm=d.get('name') or r
        if any(s==r for s in steps):
            print('####',nm,r); 
            if d.get('code'):
                c=d['code']
                try:c=base64.b64decode(c).decode()
                except Exception:pass
                print(c)
            print(json.dumps(slim(d),ensure_ascii=False)[:int(sys.argv[1])])
