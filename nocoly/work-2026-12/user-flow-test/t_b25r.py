from fixlib import *
import sys
w=Sheet('Attribute Values','MASTER-B25',lane='master')
def ch(c):
    a=dict(c['advancedSetting'])
    if sys.argv[1]=='on': a['required']='1'
    else: a.pop('required',None)
    c['advancedSetting']=a
w.change({'Attribute':ch},'for a comparison: enforced '+sys.argv[1]); print(Sheet('Attribute Values').c('Attribute')['advancedSetting'].get('required'))
