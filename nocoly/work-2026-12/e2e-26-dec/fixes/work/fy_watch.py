"""read-only: every new detailed line of the app: has it its Date at first sight?   fy_watch.py <minutes>  -> fixes/work/fy/watch.jsonl"""
from fy_lib import *
SML='6ac323960e590eb436fe2dd9'; end=time.time()+float(sys.argv[1])*60; start=f'{now():%Y-%m-%d %H:%M:%S}'; seen=set(); O=open(f'{FIX}/work/fy/watch.jsonl','a')
while time.time()<end:
    try: L=rows(SML,[],40,[{'controlId':'ctime','datatype':16,'isAsc':False}])
    except Exception: time.sleep(3); continue
    for x in L:
        if x['ctime']>=start and x['rowid'] not in seen:
            seen.add(x['rowid']); O.write(json.dumps(dict(at=stamp(),id=x['rowid'],ctime=x['ctime'],utime=x.get('utime'),date=val(SML,'Date',x),frm=val(SML,'From',x)[:40],to=val(SML,'To',x)[:40],transfer=val(SML,'Transfer',x)[:24],product=val(SML,'Product',x)[:44],lot=val(SML,'Lot/Serial Number',x)[:20]),ensure_ascii=False)+'\n'); O.flush()
    time.sleep(1.2)
