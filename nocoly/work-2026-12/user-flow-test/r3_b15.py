from fixlib import *
w=Sheet('Leads','CRM-B15','crm')
def ch(c):
    a=c['advancedSetting']; a['defaulttype']=''; a['defaultfunc']=''
w.change({'Month':ch},'no computed default any more, so that the month of the Forecast column is kept; the workflow fills it from Expected Closing')
