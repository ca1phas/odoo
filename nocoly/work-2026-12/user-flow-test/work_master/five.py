import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
from collections import Counter
OFFSW=['worksheetShareView','worksheetImport','worksheetExport','worksheetBatchOperation','recordShare','recordSystemPrinting','recordLogging','payment']
def cell(sh,lv,add,views,off=None,switches=OFFSW):
    sh['readLevel'],sh['editLevel'],sh['removeLevel']=lv; sh['canAdd']=add
    for v in sh['views']:
        on=views is None or v['viewName'] in views
        v['canRead'],v['canEdit'],v['canRemove']=on,on and lv[1]>0,on and lv[2]>0
    for k in switches: sh[k]['enable']=False
    if off is not None: sh['unableCustomButtons']=[{'buttonId':i} for i in off]
def btn_ids(ws): return [b['btnId'] for b in s.api_call('Worksheet','GetWorksheetBtns',{'appId':APP,'worksheetId':ws_id(ws),'viewId':'','rowId':''})]
def b16(r):
    cell(r.sheet('Reordering Rules'),(100,0,0),False,None,btn_ids('Reordering Rules'))
    cell(r.sheet('Packaging Barcodes'),(100,0,0),False,None)
def b17(r): r.page('Invoice Analysis')['checked']=True
def b18(r):
    for w in ('Delivery Methods','Delivery Price Rules'): cell(r.sheet(w),(100,100,100),True,None,[] if w=='Delivery Methods' else None,[])
def b20(r):
    sh=r.sheet('Products'); sh['unableCustomButtons']=[b for b in sh['unableCustomButtons'] if b['buttonId']!='6b2b7900ee32e0febcf23565']
def b21(r):
    f=[f for f in r.sheet('Employees')['fields'] if f['fieldName']=='Hourly Cost']; o=[f for f in r.sheet('Employees')['fields'] if f['fieldName']=='Wage'][0]
    assert len(f)==1; print('  a closed field looks like',{k:o[k] for k in('notRead','notEdit','notAdd')}); 
    for k in('notRead','notEdit','notAdd'): f[0][k]=o[k]
JOBS=[('Purchase User','MASTER-B16',b16,'reads Reordering Rules and Packaging Barcodes, no buttons'),('Purchase Administrator','MASTER-B16',b16,'reads Reordering Rules and Packaging Barcodes, no buttons'),
('Invoicing','MASTER-B17',b17,'opens the page Invoice Analysis'),('Sales Manager','MASTER-B18',b18,'adds, changes and deletes Delivery Methods and Delivery Price Rules, archives and unarchives'),
('Manufacturing Administrator','MASTER-B20',b20,'may press Compute Cost from Bill on Products'),('Project Administrator','MASTER-B21',b21,'Hourly Cost of employees is closed')]
if __name__=='__main__':
    go='go' in sys.argv
    for n,fid,fn,what in JOBS:
        r=Role(n,fid)
        try:
            fn(r); p=r.plan(); print('##',n,fid,len(p)); 
            for k,v in sorted(p.items(),key=str)[:24]: print('  ',k,str(v)[:200])
            if go: r.save(what)
            else: r.drop()
        except BaseException: r.drop(); raise
