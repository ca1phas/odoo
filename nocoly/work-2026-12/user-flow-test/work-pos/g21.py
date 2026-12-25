from fixlib import *
P=Sheet('POS System','POS-B21','pos'); v=P.view('Custom View'); v['name']='ZZ obsolete – Custom View'; v['advancedSetting']={**v['advancedSetting'],'showhide':'hide'}; v['editAdKeys']=['showhide']
P.save_view(v,['name','advancedSetting'],'hidden and renamed: an unfinished plug-in view without any published version')
