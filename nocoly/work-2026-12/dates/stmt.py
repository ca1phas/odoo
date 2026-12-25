import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
X='$6b20c9ce9f49f7a96707cdad-6b20c87aa62994a5e39a7919$'; DMY=f'CONCAT(RIGHT(CONCAT("0",DAY({X})),2),"/",RIGHT(CONCAT("0",MONTH({X})),2),"/",YEAR({X}))'
OLD="if (empty && out.title === named + out.date) out.title = named + until;"
NEW="if (empty && (out.title === named + told(out.date) || out.title === named + out.date)) out.title = named + told(until);"
TOLD="function told(day) { var p = day.split('-'); return Number(p[2]) + ' ' + NAMES[Number(p[1])] + ' ' + p[0]; }"
TOLDN="function told(day) { var p = day.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }"
a=sys.argv[1]
if a=='look':
    f=Flow('6b2b3f73e4b29d3f7d2423a4','DATES','dates'); c=[f.code(r['id']) for r in f.rows if r['type']==14 and len(f.code(r['id']))>9000]; f.drop(); print(len(set(c)),'different of',len(c)); c=c[0]; i=c.find('function told'); print(c[i-60:i+420]); print(c.count(OLD),c.count('function dmy'),c.count('dmy')); j=c.find(' Statement '); k=c.rfind('\nfunction ',0,j); print('inside',c[k:k+160])
if a=='do':
    f=Flow('6b2b3f73e4b29d3f7d2423a4','DATES','dates')
    try:
        N=[r for r in f.rows if r['type']==14 and len(f.code(r['id']))>9000]
        for r in N:
            c=f.code(r['id']); assert c.count(OLD)==1 and c.count(TOLD)==1; new=c.replace(TOLD,TOLDN).replace(OLD,NEW); f.set(r['id'],lambda d,new=new: d.update(code=new))
        f.publish([r['name'] for r in N],'a statement named after its date gets the date as DD/MM/YYYY')
    except BaseException as e: print('ERR',repr(e)[:300]); f.drop()
    f=Flow('6b20c97d7550ca82e627a668','DATES','dates')
    try: f.set('6b2e6613ffa867db918cf8e2',{'formulaValue':DMY}); f.publish(['Its day, without a time'],'the reference of a new statement shows its date as DD/MM/YYYY')
    except BaseException as e: print('ERR',repr(e)[:300]); f.drop()
