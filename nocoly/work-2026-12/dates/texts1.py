import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
def dmy(t): return f'CONCAT(RIGHT(CONCAT("0",DAY({t})),2),"/",RIGHT(CONCAT("0",MONTH({t})),2),"/",YEAR({t}))'
def iso_dmy(t): return f'CONCAT(RIGHT({t},2),"/",MID({t},6,2),"/",LEFT({t},4))'
which=sys.argv[1]
if which=='move':
    f=Flow('6b2ba37ffde3866cd835c441','DATES','dates')
    try:
        D='$6b2ba435f628c04aa376bf23-6aa9f847e54d2a34fa4dfef0$'; C='$6b2ba40ae4b29d3f7d63b39a-day$'
        a=f.add('6b2ba437e4b29d3f7d64114a',9,'The day in words',{'number':2,'execute':True,'type':2,'formulaValue':dmy(D)},action='106')
        f.set('6b2ba490ffa867db912b3971',lambda n: n.update(sendContent=n['sendContent'].replace(D,f'${a}-string_fx_id$')))
        b=f.add('6b2ba431fde3866cd8368799',9,'The day it waits for, in words',{'number':2,'execute':True,'type':2,'formulaValue':iso_dmy(C)},action='106')
        f.set('6b2ba433fde3866cd836943e',lambda n: n.update(sendContent=n['sendContent'].replace(C,f'${b}-string_fx_id$')))
        f.show(); f.publish(['The day in words','The day it waits for','Moved to another period','Moved, one entry waits'],'The two notices write their day as DD/MM/YYYY')
    except BaseException: f.drop(); raise
if which=='bank':
    f=Flow('6b20c97d7550ca82e627a668','DATES','dates')
    try:
        D='$6b20c9ce9f49f7a96707cdad-6b20c87aa62994a5e39a7919$'
        a=f.add('6b20c9ce9f49f7a96707cdca',9,'Its day, without a time',{'number':2,'execute':True,'type':2,'formulaValue':f'LEFT(CONCAT({D},""),10)'},action='106')
        def ch(n):
            for x in n['fields']:
                if D in str(x.get('fieldValue')): x['fieldValue']=x['fieldValue'].replace(D,f'${a}-string_fx_id$')
        f.set('6b20c9ce9f49f7a96707cdb1',ch); f.show(); f.publish(['Its day, without a time','Reference: journal code and date'],'The reference keeps its form "BNK1 Statement 2026-12-25" whatever way the date is shown')
    except BaseException: f.drop(); raise
