"""step 1: the seven views of Purchase Orders no longer name the old Create Bill.  Only the two settings change; everything else is compared."""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
OLD='6b1fa9917b41a95eb722a70c'; P=Sheet('Purchase Orders','BUTTONS','dates'); lock(P.id,'BUTTONS','dates')
try:
    for v0 in [v for v in P.views() if OLD in json.dumps(v)]:
        v=P.view(v0['viewId']); a=v['advancedSetting']; ch={}
        if OLD in str(a.get('detailbtns')): ch['detailbtns']=json.dumps([i for i in json.loads(a['detailbtns']) if i!=OLD],separators=(',',':'))
        if OLD in str(a.get('actions')): o=json.loads(a['actions']); o={k:([i for i in x if i!=OLD] if isinstance(x,list) else x) for k,x in o.items()}; ch['actions']=json.dumps(o,separators=(',',':'))
        s.api_call('Worksheet','SaveWorksheetView',{'appId':APP,'worksheetId':P.id,'viewId':v['viewId'],'editAttrs':['advancedSetting'],'editAdKeys':list(ch),'advancedSetting':ch})
        n=P.view(v0['viewId']); moved=sorted(k for k in set(v)|set(n) if k!='advancedSetting' and v.get(k)!=n.get(k)); ad=sorted(k for k in set(a)|set(n['advancedSetting']) if a.get(k)!=n['advancedSetting'].get(k)); print(n['name'],'| settings changed',ad,'| anything else',moved or 'no','| still names it',OLD in json.dumps(n))
        if [k for k in moved if k not in('lastModified','updateTime')] or set(ad)-set(ch) or OLD in json.dumps(n): raise SystemExit('STOP: something else moved')
        change_log(kind='view',id=P.id,name=P.name,finding='BUTTONS',lane='dates',steps=[n['name']],what='the old, hidden Create Bill taken out of the settings before it is deleted',backup='seven_before/purchase-views.json')
finally: unlock(P.id)
