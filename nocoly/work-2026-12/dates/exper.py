"""python3 exper.py lot:<none|other|same>   changes the lot on my second test line (no workflow), then one round of toggling"""
import sys; A_=sys.argv[1:]; sys.argv=['x','1']; src=open('/tmp/claude-0/s/904649822862/scratchpad/dates/toggle.py').read(); exec(src.split("for r in range(R_)")[0]); PR='f887b7cc-6832-416c-8e7e-c730aec70a21'
def cell(i,cid,name,typ,v): r=s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':SML,'appId':APP,'rowId':i,'newOldControl':[{'controlId':cid,'controlName':name,'type':typ,'value':v}],'projectId':PR,'triggerWorkflow':False}); return r.get('resultCode') if isinstance(r,dict) else r
LOTS={'none':'','other':'3ca10d92-5cba-4da6-9812-874f37b3f08f','same':'925e7002-0c46-4a74-b777-8182c90c9b55'}
for a in A_:
    k,v=a.split(':'); 
    if k=='lot': print('second line lot',v,cell(K['lines'][1],LC['Lot/Serial Number'],'Lot/Serial Number',29,json.dumps([{'sid':LOTS[v]}]) if LOTS[v] else '[]'))
    if k=='lot1': print('first line lot',v,cell(K['lines'][0],LC['Lot/Serial Number'],'Lot/Serial Number',29,json.dumps([{'sid':LOTS[v]}]) if LOTS[v] else '[]'))
time.sleep(1.5)
for v in (0,1):
    tick(v); want=[q*v for q in Q]; ok=False
    for t in range(6):
        time.sleep(.7); b,l=see()
        if b==want: ok=True; break
    print('tick',v,'shelves',b,'should be',want,'lot',l,'ok' if ok else 'LOST',flush=True)
print('lots on the lines',[nm_ for nm_ in [json.loads(row(SML,i).get(LC['Lot/Serial Number']) or '[]') for i in K['lines']] for nm_ in [x.get('name') for x in nm_] or ['-']])
