"""What each role gets and loses. Dry run: python3 roles_plan.py"""
import json,collections
from role_new import *
ID={n:i for i,n in D['sheets'].items()}; ACC=['Accounting Administrator','Accountant','Invoicing','Accounting Read-only']; EXP=['Expenses - Team Approver','Expenses - All Approver','Expenses Administrator']; TS=['Timesheets - Own Timesheets','Timesheets - All Timesheets','Timesheets Administrator']; SAL=['Salesperson - Personal Pipeline','Sales Manager']
DECK={'CRM':['Member']+SAL,'Sales':['Member']+SAL,'Point of Sale':['POS Cashier','POS Manager'],'Purchase':['Purchase User','Purchase Administrator'],'Inventory':['Inventory User','Inventory Administrator'],'Repairs':['Inventory User','Inventory Administrator'],'Manufacturing':['Manufacturing User','Manufacturing Administrator'],'Maintenance':['Maintenance Manager','Employee'],'Fleet':['Fleet Manager'],'Invoicing':ACC,'Expenses':ACC+['Employee']+EXP,'Employees':['HR Officer'],'Time Off':['HR Officer','Time Off Officer','Employee'],'Recruitment':['Recruiter'],'Project':['Project User','Project Administrator']+TS,'Contacts':[n for n in M if sees(R[n][ID['Contacts']])]}
VIEWS={('Stages','Archived'):['Member','Sales Manager'],('Sources','Archived'):['Member','Sales Manager'],('Activity Plans','Archived'):['Member','Sales Manager','HR Officer'],('POS Payments','Unpaid Orders'):['POS Cashier','POS Manager'],('Work Orders','Open Work Orders'):['Manufacturing User','Manufacturing Administrator'],('Work Orders','Planning'):['Manufacturing User','Manufacturing Administrator'],('Services','All'):['Fleet Manager'],('Analytic Lines','Not Billed'):['Accounting Administrator','Accountant','Invoicing','Project Administrator','Timesheets - All Timesheets','Timesheets Administrator'],('Activities','Meetings Calendar'):['Member']+SAL}
PAGES={'Expenses Analysis':['Accounting Administrator','Accountant','Expenses - All Approver','Expenses Administrator']}
LISTS={'Packaging Barcodes':['POS Cashier','POS Manager'],'Units & Packagings':['POS Cashier','POS Manager']}
NEEDS={'Create Repair':'Repair Orders','Debit Note':'Invoices','Create Bill':'Invoices'}     # a button that makes a record of another list is only for those who may add one there
CLOSE=collections.OrderedDict()
for i,l in D['buttons'].items():
    for b in l:
        if new(b['btnId']) and b['status']==1 and not b.get('disabled'):
            users=[n for n in M if sees(R[n][i])]; off=[n for n in users if not any(v['canEdit'] for v in R[n][i]['views'])]
            if b['name'] in NEEDS: off+=[n for n in users if n not in off and not R[n][ID[NEEDS[b['name']]]]['canAdd']]

            done=[n for n in users if b['btnId'] in [x.get('buttonId') for x in R[n][i].get('unableCustomButtons') or []]]
            CLOSE[(D['sheets'][i],b['name'],b['btnId'])]=[n for n in off if n not in done]
if __name__=='__main__':
    print('deck pages:',sum(len(v) for v in DECK.values()),'cells'); [print('  ',k,'→',', '.join(v)) for k,v in DECK.items()]
    print('views:',sum(len(v) for v in VIEWS.values())); print('buttons to close:',sum(len(v) for v in CLOSE.values()),'cells,',sum(1 for v in CLOSE.values() if v),'buttons'); [print('  ',k[0],'›',k[1],'→',v) for k,v in CLOSE.items() if v]
    for n in M: sh=R[n][ID['Expenses']]; sees(sh) and print('Expenses',n,sh['readLevel'],[v['viewName'] for v in sh['views'] if v['canRead']])
    k=next((x for m in M.values() for sh in m['sheets'] for x in sh.get('unableCustomButtons') or []),None); print('a closed button looks like',k)
