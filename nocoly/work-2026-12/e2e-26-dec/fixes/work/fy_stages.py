"""read-only: the log of the stages against the tasks.   fy_stages.py [all]
   for each task, stage and project: the sum of Change must be 1 where the task stands now (and is no template), else 0"""
from fy_lib import *
import collections
LOG='6b2b7d553c113f17706172b7'; TASK='6b201cbb7b41a95eb722c2a8'; NOTE='6b2b7d5d4c38d63d3e811b5a'
def page(ws,p):
    q=tries(s.api_call,'Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':'','isGetWorksheet':False}); d=q.get('data') if isinstance(q.get('data'),dict) else q; return d.get('data') or [],d.get('count') or 0
def every(ws):
    a,n=page(ws,1)
    with cf.ThreadPoolExecutor(6) as ex: Q=list(ex.map(lambda p:page(ws,p)[0],range(2,(n+199)//200+1)))
    return {x['rowid']:x for l in [a]+Q for x in l}
def load():
    R=every(LOG); T=every(TASK); G=collections.defaultdict(list)
    for x in R.values(): G[((sids(LOG,'Task',x) or [''])[0],(sids(LOG,'Stage',x) or [''])[0],(sids(LOG,'Project',x) or [''])[0])].append(x)
    return R,T,G
if __name__=='__main__':
    R,T,G=load(); print(len(R),'rows,',len(T),'tasks'); bad=[]; pairs=[]
    for (t,st,pr),l in G.items():
        l.sort(key=lambda x:x['ctime']); run=0
        for x in l:
            v=float(val(LOG,'Change',x) or 0)
            if v>0 and run>=1: pairs.append((t,st,pr,x,l))
            run=max(0,run+v) if False else run+v
        if t: 
            n=str((T.get(t) or {}).get(NOTE) or '').split('|'); want=1 if len(n)==3 and n[0]==st and n[1]==pr else 0
            if run!=want: bad.append((t,st,pr,run,want,l))
    print(len(pairs),'rows more than one +1 in a row;',len(bad),'groups whose sum is not what the note of the task says')
    for t,st,pr,run,want,l in bad:
        x=l[0]; print('  ',val(LOG,'Task Name',x)[:52],'|',val(LOG,'Stage',x)[:18],'|',val(LOG,'Project',x)[:34],'| sum',run,'want',want,'|',[(val(LOG,'Change',y)[:4],y['ctime'][5:19]) for y in l][:5],'' if t in T else '(task gone)')
    json.dump([[t,st,pr,run,want,[y['rowid'] for y in l]] for t,st,pr,run,want,l in bad],open(f'{FIX}/work/fy/stages_bad.json','w'))
