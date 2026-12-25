from fixlib import *
w=Sheet('Activity Plan Steps','CRM-B1','crm')
r=w.rule('A step for a default user names the person')
r['ruleItems'][0]['controls'][0]['controlId']='6ab0cfab805aef703286d90c'
r['ruleItems'][0]['message']='Choose the person under Assigned To, or choose Ask at Launch.'
w.save_rule(r,'the message stands on Assignment: a person cell of a table cannot be filled while it carries a message itself')
