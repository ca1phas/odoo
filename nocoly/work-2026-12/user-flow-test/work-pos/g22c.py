from fixlib import *
S=Sheet('Sessions','POS-B22','pos'); v=S.view('Session Reconciliation')
ids=[S.c(n)['controlId'] for n in ['Session ID','POS Configuration','Closing Date','Expected Cash in Drawer','Closing Cash Counted','Closing Difference','Difference Accepted By','Opened By','Status','Opening Cash Counted','Cash Payments Received','Cash In','Cash Out','Bank Payments Received','Closing Notes']]
v['showControls']=ids; v['advancedSetting']={**v['advancedSetting'],'customShowControls':json.dumps(ids)}; v['editAdKeys']=['customdisplay','customShowControls']
S.save_view(v,['showControls','advancedSetting'],'expected, counted and difference stand first')
