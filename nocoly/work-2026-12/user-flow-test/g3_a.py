from fixlib import *
w=Sheet('Activity Plans','CRM-G3','crm')
c=w.c('Activities To Create'); a=c['advancedSetting']
print({k:v for k,v in a.items() if k!='controlssorts'}); print(a.get('controlssorts'))
n='6ab0cfab805aef703286d911'
def ch(c):
    c['showControls']=c['showControls']+[n] if n not in c['showControls'] else c['showControls']
    s_=json.loads(c['advancedSetting'].get('controlssorts') or '[]')
    if s_ and n not in s_: c['advancedSetting']['controlssorts']=json.dumps(s_+[n])
    c['advancedSetting']['allowlink']='1'
print(w.change({'Activities To Create':ch},'The steps of a plan show their Note, and a step can be opened'))
