"""E2E-WMS-B15: a whole box with two products is moved with Relocate.   fy_box.py setup | whole <n> | part | state"""
from fy_lib import *
ST='6ac323b20e590eb436fe2e1c'; LO=ws_id('Locations'); PK=ws_id('Packages'); REL='6b2bc3cf4c38d63d3e819af8'; P=f'{FIX}/work/fy/box.json'; J=json.load(open(P)) if os.path.exists(P) else {}
SAU='0e50af3b-824d-46e7-837d-b71beb566e37'; MUG='ac6f3d79-ec8d-4e04-a31d-032bcdb393d2'; SHELF_A='08c18d0f-4e40-4b66-8199-a82bea535b1a'; STOCK='94c7a1e1-5e19-4434-81c7-52bada78cd79'
def lines(**w):
    out=[]
    for p in (MUG,SAU):
        for x in rows(ST,[{'controlId':ct(ST,'Product')['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[p]}],60):
            q=float(val(ST,'On Hand',x) or 0); l=(sids(ST,'Location',x) or [''])[0]; b=(sids(ST,'Package',x) or [''])[0]
            if q>0 and all({'loc':l,'box':b}[k]==v for k,v in w.items()): out.append(dict(id=x['rowid'],p='mug' if p==MUG else 'saucer',q=q,loc=l,box=b))
    return out
def relocate(ids,to=None,box=None):
    v={'Relocate To':to,'Relocate To Package':box,'Reason for Relocation':'TEST 28DEC FY'}
    for i in ids: s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':ST,'appId':APP,'rowId':i,'newOldControl':fields(ST,v),'triggerWorkflow':False})
    return wfm.start_process(s,ST,REL,sources=list(ids))
def wait(f,secs=60):
    t=time.time()
    while time.time()-t<secs:
        r=f()
        if r: return r
        time.sleep(1.5)
def name(l): return {J.get('p1'):'Place 1',J.get('p2'):'Place 2',SHELF_A:'Shelf A'}.get(l,l[:8])
def state(): return [(x['p'],x['q'],name(x['loc']),'in the box' if x['box']==J['box'] else 'loose' if not x['box'] else 'another box') for x in lines() if x['loc'] in(J['p1'],J['p2'])]
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='setup':
        for k,n in (('p1','TEST 28DEC FY Place 1'),('p2','TEST 28DEC FY Place 2')):
            if not J.get(k): J[k]=add(LO,{'Location Name':n,'Location Type':'Internal','Parent Location':STOCK}); json.dump(J,open(P,'w'))
        if not J.get('box'): J['box']=add(PK,{'Pack Date':f'{now():%Y-%m-%d}'}); json.dump(J,open(P,'w'))
        time.sleep(8); l=[x for x in lines(loc=SHELF_A,box='')]; print('loose on Shelf A',[(x['p'],x['q']) for x in l]); relocate([x['id'] for x in l],J['p1'],J['box']); wait(lambda: len(lines(loc=J['p1'],box=J['box']))==2); time.sleep(4); print(hms(),val(PK,'Package Reference',one(PK,J['box'])),state())
    if a[0]=='state': print(hms(),state(),'box says',val(PK,'Quantity in Package',one(PK,J['box'])))
    if a[0]=='whole':
        ok=0
        for k in range(int(a[1])):
            l=[x for x in lines() if x['loc'] in(J['p1'],J['p2'])]; here=[x for x in l if x['box']==J['box']]
            if len(here)<2:      # put the box together again first
                loose=[x for x in l if not x['box']]; place=here[0]['loc'] if here else loose[0]['loc']; relocate([x['id'] for x in loose],place,J['box']); wait(lambda: len(lines(box=J['box']))==2); time.sleep(6); here=lines(box=J['box'])
            src=here[0]['loc']; dst=J['p2'] if src==J['p1'] else J['p1']; t=hms(); relocate([x['id'] for x in here],dst); wait(lambda: len([x for x in lines(loc=dst)])==2 and not lines(loc=src),70); time.sleep(3); after=lines(loc=dst); r=len(after)==2 and all(x['box']==J['box'] for x in after) and not lines(loc=src); ok+=r
            time.sleep(4); print(t,'RIGHT' if r else 'WRONG',f'{name(src)} to {name(dst)}:',state(),'| box says',val(PK,'Quantity in Package',one(PK,J['box'])),flush=True)
        print(ok,'of',a[1],'right')
    if a[0]=='part':          # one line of two: it must be taken out of the box, the other one stays in it
        here=lines(box=J['box']); assert len(here)==2; x=here[0]; dst=J['p2'] if x['loc']==J['p1'] else J['p1']; print(hms(),'only',x['p'],'is moved'); relocate([x['id']],dst); wait(lambda: lines(loc=dst)); time.sleep(8); print(hms(),state(),'| box says',val(PK,'Quantity in Package',one(PK,J['box'])))
