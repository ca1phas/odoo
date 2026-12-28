"""E2E-MASTER-B7, B8: only these cells.  python3 fixes/work/projectr_roles.py plan|save
   Product Manager: the page Settings closed.  Accountant, Invoicing, Accounting Read-only: Valuation Adjustments as Accounting Administrator and CEO have it (see all, change nothing)."""
import sys,json; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
import projectr_rl as rl; from projectr_rl import *
rl.IDS.update({x['name']:x['roleId'] for x in json.load(open(f'{FIX}/work/projectr_rolelist.json'))}); go=sys.argv[1:]==['save']
ref=[x for x in model(rl.IDS['Accounting Administrator'])['sheets'] if x['sheetName']=='Valuation Adjustments'][0]
SW=('recordLogging','worksheetBatchOperation','recordShare','payment','recordSystemPrinting','worksheetShareView','worksheetImport','worksheetExport','recordDiscussion','recordAttachmentDownload','worksheetLogging','worksheetDiscuss')
def va(r):
    """see all, change nothing; the switches as on the other worksheets this role only sees (no export: only Accounting Administrator exports)"""
    a=r.sheet('Valuation Adjustments'); assert a['sheetId']==ref['sheetId']
    seen=[x for x in r.m['sheets'] if (x['readLevel'],x['editLevel'],x['removeLevel'])==(100,0,0) and not x['canAdd'] and ''.join('1' if x[k]['enable'] else '0' for k in SW)=='000000001111']; assert len(seen)>20
    for k in SW: a[k]=copy.deepcopy(seen[0][k])
    a.update(canAdd=False,readLevel=100,editLevel=0,removeLevel=0)
    for v in a['views']: v.update(canRead=True,canEdit=False,canRemove=False)
def pm(r): r.page('Settings')['checked']=False
for n,f,do,what in [('Product Manager','E2E-MASTER-B7',pm,'the page Settings is closed')]+[(n,'E2E-MASTER-B8',va,'Valuation Adjustments can be seen, not changed') for n in('Accountant','Invoicing','Accounting Read-only')]:
    r=Role(n,f)
    try:
        do(r); p=r.plan(); say('##',n,len(p),'cells:'); [say('   ',k,a,'->',b) for k,(a,b) in p.items()]
        if go and p: say('   saved as wanted:',r.save(what))
        else: r.drop()
    except BaseException: r.drop(); raise
