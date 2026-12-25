from fixlib import *
def add_index(sheet, finding, name, fields, what, sparse=True):
    w=Sheet(sheet,finding,'purchase'); lock(w.id,finding,'purchase')
    try:
        r=s.api_call('Worksheet','AddRowIndex',{'appId':APP,'worksheetId':w.id,'customeIndexName':name,'indexFields':[{'fieldId':f,'indexType':'1','isSystem':False} for f in fields],'uniqueIndex':True,'wildcardIndex':False,'sparseIndex':sparse,'backgroundIndex':True})
        print('add',json.dumps(r,ensure_ascii=False)[:300])
        for k in range(30):
            time.sleep(5); q=s.api_call('Worksheet','GetRowIndexes',{'worksheetId':w.id,'appId':APP}); q=q.get('data',q)['worksheetRowIndexConfigs']
            st=[(x.get('customeIndexName'),x.get('indexStateId')) for x in q]
            if st and st[-1][1]!=0: break
        print(st); change_log(kind='unique index',id=w.id,name=sheet,finding=finding,lane='purchase',steps=[name],what=what,before='no index of this name')
    finally: unlock(w.id)
if __name__=='__main__':
    add_index('Lots & Serial Numbers','WMS-B9','One number per product',['6ac322ae6f62fbbb4fe6e61f','6ac327550e590eb436fe2f76'],'Unique index: a lot or serial number once per product')
