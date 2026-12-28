"""E2E-PRJ-B9: of several runs for one task only the newest notes the stage.   fy_prjb9.py try|publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
W='6b2b7d89fde3866cd806b66e'; TASK='6b201cbb7b41a95eb722c2a8'; NAME='Stage Run (Service)'; AL='x_task__stage_run'; P=f'{FIX}/work/fy/prjb9.json'
D='/tmp/claude-0/s/540252497051/scratchpad/uft/health/wfd/'
if wf_info(W)['by']!=ME and (now().replace(tzinfo=None)-datetime.datetime.strptime(wf_info(W)['last'],'%Y-%m-%d %H:%M:%S')).total_seconds()<1800: raise SystemExit('changed by a colleague a moment ago')
w=Sheet('Tasks','E2E-PRJ-B9','financey'); assert w.id==TASK; have=[c for c in w.controls if c.get('alias')==AL]
if have: F=have[0]['controlId']
else:
    like=w.c('6b2b7d5d4c38d63d3e811b5a'); F=list(w.add([dict(controlName=NAME,type=2,enumDefault=like['enumDefault'],alias=AL,desc='The run that notes the stage of this task.',hint='',fieldPermission='011',sectionId=like.get('sectionId') or '',row=9999,col=0,size=like.get('size') or 6,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: the run that notes the stage of the task').values())[0]
w.load(); c=w.c(F); say('field',F,{k:c.get(k) for k in('controlName','alias','fieldPermission','type')}); json.dump({'field':F},open(P,'w'))
# the condition "is this run", as Check Availability writes it
q=None
for fn in os.listdir(D):
    t=open(D+fn,encoding='utf-8').read()
    if '6b2bb3feee32e0febcf2c42f' in t:
        for x in json.loads(t)['det'].values():
            for g in x.get('filters') or []:
                for a in g['conditions']:
                    for z in a:
                        if z.get('filedId')=='6b2bb3feee32e0febcf2c42f' and any(v.get('controlId')=='instanceId' for v in z['conditionValues']): q=z
    if q: break
assert q; say('pattern',q['conditionId'],[(v.get('nodeId'),v.get('nodeName'),v.get('controlId'),v.get('nodeType'),v.get('appType')) for v in q['conditionValues']])
f=Flow(W,'E2E-PRJ-B9','financey')
try:
    st,sn=f.rows[0]['id'],f.rows[0]['name']; N1='This run notes the stage'; N2='The task now'; b=f.id(N2)
    a=f.add(st,SEARCH,N1,action='421',ws=TASK)
    f.set(a,{'appId':TASK,'appType':1,'actionId':'421','executeType':2,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(a,N1,SEARCH,'421','rowid','Record ID',2,'1',[ref(st,sn,0,'','rowid','Record ID')])]]}],'fields':[{'fieldId':F,'type':2,'enumDefault':2,'fieldValue':f'${SYS}-instanceId$','alias':AL}]})
    def more(d):
        g=d['filters'][0]['conditions']; assert len(g)==1 and len(g[0])==1 and g[0][0]['filedId']=='rowid'
        z=copy.deepcopy(q); z.update(nodeId=b,nodeName=N2,nodeType=7,appType=1,actionId='406',filedId=F,filedValue=NAME,filedTypeId=2,enumDefault=2); g[0].append(z)
    f.set(b,more); no=[r['id'] for r in f.rows if r['type']==PATH and r['name']=='No'][0]; d=f.d(a); say('write',[(x['fieldId']==F,x.get('fieldValue')) for x in d['fields'] if x.get('fieldValue')],'goes on:',d.get('executeType')); say('look',[(z['filedValue'],z['conditionId'],[(v.get('nodeName'),v.get('controlId')) for v in z['conditionValues']]) for z in f.d(b)['filters'][0]['conditions'][0]])
    f._read(); say('order',' > '.join(r['name'] for r in f.rows[:5])); df=f.diff(quiet=True); say('differs:',sorted(df)); assert set(df)<={N1,N2},df; ok,t=f.check(); say('valid',ok,'' if ok else t[:400])
    if ok and sys.argv[1]=='publish': f.publish([N1,N2],'Two other workflows put a new task into its first stage at the same moment, and each write starts this workflow. Each run writes its own id first; after the eight seconds only the newest run goes on, so a stage is noted once')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
