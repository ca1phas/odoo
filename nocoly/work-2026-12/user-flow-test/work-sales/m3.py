from fixlib import *
w=Sheet('Orders','MASTER-B3','sales')
def ch(c): c['advancedSetting'].pop('showtitleid',None)
w.change({'Customer':ch},'the picker and the field show Display Name (company, person) like the other contact fields')
w=Sheet('Orders','MASTER-B3','sales'); print(w.c('Customer')['advancedSetting'])
