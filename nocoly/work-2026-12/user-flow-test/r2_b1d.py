from fixlib import *
w=Sheet('Activity Plan Steps','CRM-B1','crm')
r=w.rule('A step for a default user names the person')
r['checkType']=2
w.save_rule(r,'checked when the plan is saved, so that no cell of the table is locked by the message')
