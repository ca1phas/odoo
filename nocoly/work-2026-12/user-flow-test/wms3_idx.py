from fixlib import *
def idx(ws):
    r=s.api_call('Worksheet','GetRowIndexes',{'worksheetId':ws,'appId':APP}); return r.get('data',r)['worksheetRowIndexConfigs']
def add_index(name,fields,title,finding,sparse=False):
    w=Sheet(name,finding,'wms3'); lock(w.id,finding,'wms3')
    try:
        have=[i for i in idx(w.id) if i['customeIndexName']==title]
        if not have:
            r=s.api_call('Worksheet','AddRowIndex',{'appId':APP,'worksheetId':w.id,'customeIndexName':title,'indexFields':[{'fieldId':w.c(f)['controlId'],'indexType':'1','isSystem':False} for f in fields],'uniqueIndex':True,'wildcardIndex':False,'sparseIndex':sparse,'backgroundIndex':True}); print(json.dumps(r,ensure_ascii=False)[:300])
            change_log(kind='unique index',id=w.id,name=name,finding=finding,lane='wms3',what=title+': '+' + '.join(fields),before='no index')
        for k in range(12):
            i=[x for x in idx(w.id) if x['customeIndexName']==title]; print(k,[(x['indexConfigId'],x['indexStateId']) for x in i],flush=True)
            if i and i[0]['indexStateId']!=0: break
            time.sleep(8)
    finally: unlock(w.id)
def rm_index(name,cid,finding):
    w=Sheet(name,finding,'wms3'); i=[x for x in idx(w.id) if x['indexConfigId']==cid]
    if not i or i[0]['createTime']<'2026-12-25 12:': raise Stop('not mine')
    r=s.api_call('Worksheet','RemoveRowIndex',{'appId':APP,'worksheetId':w.id,'indexConfigId':cid}); print(json.dumps(r,ensure_ascii=False)[:200])
    change_log(kind='unique index',id=w.id,name=name,finding=finding,lane='wms3',what='removed my failed index '+cid,before='index that was not built'); time.sleep(2); print('left',[(x['customeIndexName'],x['indexStateId']) for x in idx(w.id)])
