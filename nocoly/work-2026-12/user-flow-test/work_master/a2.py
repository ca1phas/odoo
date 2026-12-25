from rm import *
import re
biz=[n for n in RM if n not in('Administrator','Operator','Developer','Member')]
print('fields hidden on Employees / Versions / Analytic Lines per role (only roles that read it)')
P=re.compile(r'wage|hourly|cost|birth|ident|passport|ssnid|bank|salary|gender|marital|private|emergency|visa|permit|nationality|children|spouse',re.I)
for sh in('Employees','Employee Versions','Employees Left Out','Contacts','Analytic Lines','Job Positions','Work Centers'):
    for n in biz+['Member']:
        if M[n].get(sh,'-')=='-': continue
        s=[x for x in RM[n]['sheets'] if x['sheetName']==sh][0]
        f=[x for x in s['fields'] if P.search(x['fieldName'])]
        vis=[x['fieldName'] for x in f if not x['notRead']]
        v=[x['viewName'] for x in s['views'] if x['canRead']]
        print(sh,'|',n,'| views',v if len(v)<4 else len(v),'| private-type fields',len(f),'visible:',vis[:14] if vis else 'none')
def en(d): return isinstance(d,dict) and d.get('enable')
print('EXPORT/IMPORT/SHARE')
for n in RM:
    c={k:[s['sheetName'] for s in RM[n]['sheets'] if en(s[k]) and M[n][s['sheetName']]!='-'] for k in('worksheetExport','worksheetImport','worksheetShareView','recordShare')}
    print(n,{k:(len(v),v[:3]) for k,v in c.items() if v}, 'gen',[k for k in('generalExport','generalImport','gneralShare') if en(RM[n][k])], 'way',RM[n]['permissionWay'],'members',len(RM[n].get('userIds') or []))
