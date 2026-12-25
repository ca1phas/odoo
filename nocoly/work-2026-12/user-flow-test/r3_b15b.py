from fixlib import *
import glob
old=None
for p in sorted(glob.glob(f'{FIX}/backup/*'),key=os.path.getmtime,reverse=True):
    t=open(p).read() if p.endswith('.json') else ''
    if 'MONTH($6aad111d7d58b0f449314227$)==1' in t:
        def find(o):
            if isinstance(o,dict):
                if o.get('controlId')=='6ab607357d58b0f44955a488' and 'MONTH(' in str(o.get('advancedSetting',{}).get('defaultfunc')): return o
                for x in o.values():
                    r=find(x)
                    if r: return r
            if isinstance(o,list):
                for x in o:
                    r=find(x)
                    if r: return r
        old=find(json.loads(t))
        if old: break
fx=json.loads(old['advancedSetting']['defaultfunc'])
D='$6aad111d7d58b0f449314227$'; M='$6ab607357d58b0f44955a488$'
fx['expression']='IF(ISBLANK('+D+'),'+M+','+fx['expression']+')'
print(fx['expression'][:120], fx['expression'][-60:])
w=Sheet('Leads','CRM-B15','crm')
def ch(c): c['advancedSetting'].update(defaulttype='1',defaultfunc=json.dumps(fx,ensure_ascii=False))
w.change({'Month':ch},'the computed month keeps the month of the column while Expected Closing is empty')
