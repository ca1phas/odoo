#!/usr/bin/env python3
"""crm lead's own reader: dump one worksheet snapshot (controls, views, rules, buttons) in short form. ./crm_dump.py <ws id or name> [c|v|r|b]"""
import json,os,sys
R=os.path.dirname(os.path.abspath(__file__))
SYS={'rowid','ownerid','caid','ctime','utime','uaid','wfname','wfcuaids','wfcaid','wfctime','wfrtime','wfcotime','wfdtime','wfftime','wfstatus'}
names={}; wsn={}
for f in os.listdir(f'{R}/snap/ws'):
    j=json.load(open(f'{R}/snap/ws/{f}')); wsn[j['info']['worksheetId']]=j['info']['name']
    for c in j['info']['template']['controls']: names[c['controlId']]=c['controlName']
q=sys.argv[1]; what=sys.argv[2] if len(sys.argv)>2 else 'cvrb'
wid=q if q in wsn else [k for k,v in wsn.items() if v==q][0]
d=json.load(open(f'{R}/snap/ws/{wid}.json')); info=d['info']
def nm(x): return names.get(x,x)
print('##',info['name'],wid,'count',info.get('count'),'allowAdd',info.get('allowAdd'))
if 'c' in what:
    for c in sorted(info['template']['controls'],key=lambda c:(c.get('sectionId') or '',c['row'],c['col'])):
        if c['controlId'] in SYS: continue
        a=c.get('advancedSetting') or {}
        keep={k:v for k,v in a.items() if k in('defsource','defaulttype','defaultfunc','min','max','filters','dynamicsrc','checktype','allowadd','allowedit','allowdelete','allowlink','allowcancel','showtype','sectionshow','choicerange','usertype','verifytype','searchtype','regex','filterregex') and v not in('','[]')}
        o=[ (x['key'][:6],x['value']) for x in (c.get('options') or []) if not x.get('isDeleted')]
        print(f"{c['row']:>4},{c['col']} {c['controlName']}{'*' if c.get('required') else ''} [{c['alias']}] t{c['type']} perm {c.get('fieldPermission')} uniq {c.get('unique')} {c['controlId']} ds={wsn.get(c.get('dataSource'),c.get('dataSource') and nm(c['dataSource'].strip('$')))} src={nm(c.get('sourceControlId'))} ed={c.get('enumDefault')} ed2={c.get('enumDefault2')} default={c.get('default')} hint={c.get('hint')!r} desc={c.get('desc')!r} {json.dumps(keep,ensure_ascii=False)[:700]} {o if o else ''}")
if 'v' in what:
    for v in info['views']:
        a=v.get('advancedSetting') or {}
        print('VIEW',v['name'],v['viewId'],'type',v['viewType'],'control',nm(v.get('viewControl')),'filters',json.dumps([{**{k:x.get(k) for k in('filterType','dynamicSource','values','value','dateRange','spliceType')},'c':nm(x.get('controlId')),'g':[{**{k:y.get(k) for k in('filterType','values','value','dateRange','spliceType')},'c':nm(y.get('controlId'))} for y in (x.get('groupFilters') or [])]} for x in v.get('filters') or []],ensure_ascii=False),'cols',[nm(x) for x in (v.get('displayControls') or [])],'show',[nm(x) for x in (v.get('showControls') or [])],'sort',[(nm(x.get('controlId')),x.get('isAsc')) for x in v.get('moreSort') or []],'fast',[nm(x.get('controlId')) for x in v.get('fastFilters') or []], {k:a[k] for k in a if k in('groupsetting','navshow','navempty','navsorts','navfilters','groupView','sectionset','enablerules','coverstyle','defaultlayout','groupshow','groupempty','groupopen','hidebtn','batchbtn','listbtns')})
if 'r' in what:
    for r in info.get('rules') or []: print('RULE',json.dumps(r,ensure_ascii=False)[:1800].replace('\n',' '))
if 'b' in what:
    for b in d['btns']: print('BTN',json.dumps(b,ensure_ascii=False)[:2500])
