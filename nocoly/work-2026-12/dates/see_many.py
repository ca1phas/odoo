"""opens lists and records of many worksheets in three browsers and looks for dates in the old form"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import subprocess
names=sys.argv[1].split('|'); T=[]
D=json.load(open(sorted([f'../dates/{x}' for x in os.listdir('../dates') if x.startswith('check_')])[-1])); by={n:(w,[c for c in l if c[3] not in('011','010','000','001')]) for n,w,l in D}
def one(n):
    w,l=by[n]; cid=[c[0] for c in l][:8]
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w,'appId':APP,'viewId':w,'pageIndex':1,'pageSize':50,'searchType':1,'status':1,'sortControls':[],'filterControls':[],'keyWords':''}); d=r.get('data',r); rows=(d.get('data') if isinstance(d,dict) else d) or []
    best=max(rows,key=lambda x:sum(1 for i in cid if x.get(i)),default=None); return dict(n=n,w=w,row=best['rowid'] if best else '',f=[c[1] for c in l])
with cf.ThreadPoolExecutor(6) as ex: T=list(ex.map(one,names))
js=open('../dates/see_many.js',encoding='utf-8').read(); P=[]
for k,tag in enumerate(('ga','gb','gc')):
    part=T[k::3]
    if part: P.append(subprocess.Popen(['./e','-t','95',tag],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)); P[-1].stdin.write('const LIST='+json.dumps(part,ensure_ascii=False)+';\n'+js); P[-1].stdin.close()
for p in P: print('\n'.join(l[:420] for l in p.stdout.read().splitlines() if 'NOTE' not in l and l.strip()))
