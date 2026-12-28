"""E2E-WMS-B16: the steps that make a detailed line give its Date (now).   fy_b16.py <workflow id> try|publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
from fixlib import _fn
D='6ac3239c0e590eb436fe2dea'; R=[r for r in json.load(open(f'{FIX}/work/fy/makers.json'))]; W,what=sys.argv[1:3]
src=[r for r in R if r['name']=='Inventory - package unpack ledger'][0]; x=_fn.get_node_detail(s,src['wf'],src['step'],6); x=x.get('data',x); like=[f for f in x['fields'] if f['fieldId']==D][0]; assert like.get('fieldValueId')=='nowTime' and like.get('nodeName')=='System',like
steps=[r['step'] for r in R if r['wf']==W and not r['date']]; assert steps
f=Flow(W,'E2E-WMS-B16','financey',quiet=60)
try:
    for st in steps:
        def ch(d):
            e=[q for q in d['fields'] if q['fieldId']==D]; assert len(e)==1 and not e[0].get('fieldValue') and not e[0].get('nodeId') and not e[0].get('fieldValueId'),e
            e[0].update({k:v for k,v in like.items() if k not in('fieldId','desc','require','sourceControlType','enumDefault','alias','advancedSetting')})
        f.set(st,ch); e=[q for q in f.d(st)['fields'] if q['fieldId']==D][0]; assert e.get('fieldValueId')=='nowTime' and e.get('nodeId')==like['nodeId'],e
    df=f.diff(quiet=True); say('differs:',{k:len(v) for k,v in df.items()}); mp=(f.raw.get('data') or f.raw)['flowNodeMap']
    assert len(df)<=len(steps),'more steps differ: '+str(list(df))
    val=lambda q: (q.get('fieldId'),str(q.get('fieldValue') or ''),str(q.get('nodeId') or ''),str(q.get('fieldValueId') or ''),bool(q.get('isClear')))
    for st in steps:      # every other field of the step says what it said
        B=[val(q) for q in f.before[st]['fields'] if q['fieldId']!=D]; C=[val(q) for q in f.det[st]['fields'] if q['fieldId']!=D]
        if B!=C:
            dif=[(x,y) for x,y in zip(B,C) if x!=y]; dead=[x for x,y in dif if x[:2]==y[:2] and x[2] and x[2] not in mp]; assert len(B)==len(C) and len(dif)==len(dead),dif[:3]
            say('   a field that pointed at a step that is gone:',[(x[0],x[1][:40]) for x in dead])
        others=[l for v in df.values() for l in v if not l.startswith('.fields[')]; assert not others,others
    ok,t=f.check(); say('valid',ok,'' if ok else t[:400])
    if ok and what=='publish': f.publish([''],'The detailed line this step makes gets its Date (the present time) at once; before, another workflow wrote it 5 to 75 seconds later and Save was refused meanwhile')
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as q: say('drop',repr(q)[:200])
    raise SystemExit(1)
