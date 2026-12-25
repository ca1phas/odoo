import sys,glob,os; sys.path.insert(0,'.')
from fixlib import *
w=ws_id('Contacts'); b=sorted(glob.glob(f'fixes/backup/{w}.fields.*'),key=os.path.getmtime)[-1]
log_fix('sales','MASTER-B5','done','On a company, Relate existing Record now offers only active contacts with a name that belong to no company and have no contacts of their own. A person can no longer land in two companies, nor a company with contacts under another one.','在公司的联系人表里点「关联已有记录」，现在只会列出启用、有姓名、不属于任何公司、自己也没有下属联系人的记录。一个人不会再被放进两家公司，有联系人的公司也不会被放到另一家公司下面。',
 objects=['field Contacts > Contacts 6aa8a452f363582dd37a50dc: filter of the records it offers'],
 undo='take the filter out of the field again; the field as it was: '+b,
 test='Companies A and B, a person of A, a free person. On B: arrow beside New Contact, Relate existing Record, search; chose the free person and saved. Opened A and New Contact there',
 seen='The search offered only the free person, not A, not B itself, not the person of A. After saving she is in B and her Company is B. A still shows its person, New Contact opens with Company A filled in. No failed run',
 left='Of 289 contacts two test records made before the repair are still wrong: TEST UAT MASTER Recheck Aini (two companies) and TEST UAT MASTER Recheck Co B (three levels). A value written by import or from outside is not checked by this filter',
 records=['Contact TEST UAT SALES B5 Company A 2d6ad5a8','Contact TEST UAT SALES B5 Company B abd170a3','Contact TEST UAT SALES B5 Free person 59b5d1cd','Contact TEST UAT SALES B5 Person of A f2ce77d0'])
