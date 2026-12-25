from fixlib import *
w=Sheet('Leads','CRM-G11','crm'); m=w.c('Month'); er=w.c('Expected Revenue')
N=['January','February','March','April','May','June','July','August','September','October','November','December']
COL=['#C9E6FC','#C3F2F2']
opts=[]
for y in range(2026,2037):
    for i,n in enumerate(N):
        opts.append({'key':f'00000000-0000-4000-8000-000000{y}{i+1:02d}','value':f'{n} {y}','index':len(opts)+1,'isDeleted':False,'color':COL[y%2],'score':0,'hide':False})
f1={'controlName':'Closing Month','type':11,'alias':'closing_month','fieldPermission':'011','options':opts,'enumDefault':1,'enumDefault2':1,'desc':'','row':m['row'],'col':1,'size':6,'attribute':0,'required':False,'advancedSetting':{'showtype':'0','sorttype':'zh'}}
f2={'controlName':'Prorated Revenue','type':31,'alias':'prorated_revenue','fieldPermission':'100','dataSource':f"$6aad111d7d58b0f449314222$*$6ab96d2f805aef703286531b$/100",'enumDefault':1,'enumDefault2':2,'dot':2,'desc':'Expected Revenue times Probability: what the opportunity is likely to bring.','unit':'','advancedSetting':{'suffix':'RM','thousandth':'0','roundtype':'2','nullzero':'1','dotformat':'0'}}
print(w.add([f1,f2],'Closing Month (with the year) and Prorated Revenue for the Forecast board'))
c=w.c('Closing Month'); print(c['controlId'],len(c['options']),[(o['key'],o['value'],o['index']) for o in c['options'][:2]],c['dataSource'])
c=w.c('Prorated Revenue'); print({k:c.get(k) for k in ['controlId','row','col','size','type','dataSource','enumDefault','enumDefault2','dot','advancedSetting','fieldPermission']})
