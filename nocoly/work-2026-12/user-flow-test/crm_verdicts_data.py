v("CRM-01","partly","The team, the stage and all lists can be set up, archived and brought back. Negative days and months are accepted, one person can be in two teams without a word, and a stage or a source made by mistake cannot be taken away.",
  ["Sales Teams: TEST UAT CRM Klang Valley team, TEST UAT CRM Penang team","Stages: TEST UAT CRM Negotiation","CRM Tags: TEST UAT CRM Repeat buyer","Campaigns: TEST UAT CRM Year-end fair","Mediums: TEST UAT CRM Fair booth","Sources: TEST UAT CRM Fair visitor","Lost Reasons: TEST UAT CRM Chose a competitor","Recurring Plans: TEST UAT CRM Quarterly"])
v("CRM-02","bug","Types and plans can be made, but a plan step refused for a missing person stays refused after the person is chosen: the row must be deleted and typed again. A step has no place for its note, and a plan cannot be retired.",
  ["Activity Types: TEST UAT CRM Send offer, TEST UAT CRM Site visit, TEST UAT CRM Old type","Activity Plans: TEST UAT CRM New customer plan, TEST UAT CRM After the quotation, TEST UAT CRM Keep in touch"])
v("CRM-03","partly","From the first call to the won deal everything works, and the figures follow the order. Only Sum of Orders includes the tax, so it does not match Expected Revenue.",
  ["Contacts: TEST UAT CRM Seri Ampang Sdn. Bhd.","Products: TEST UAT CRM office layout service","Leads: TEST UAT CRM office chairs for Seri Ampang","Orders: S00666"])
v("CRM-04","partly","Unassigned enquiries can be found, quoted and handed out, and they take the team the person belongs to or leads. A salesperson who is in no team leaves the opportunity without a team, and nothing says so.",
  ["Leads: TEST UAT CRM enquiry from the website, TEST UAT CRM enquiry by phone","Orders: S00668","Contacts: TEST UAT CRM Walk-in Trading"])
v("CRM-05","partly","The first quotation makes the company and the person, nobody is made twice, and a known email is recognised. The prospect's address, job position and website have no field on the opportunity, and the person that was made cannot be changed afterwards (known contact rule, SALES-01).",
  ["Leads: TEST UAT CRM counter for Kopi Kita, stools for Kopi Kita, sign board, one lamp","Orders: S00671, S00672, S00673, S00674","Contacts: TEST UAT CRM Kopi Kita Sdn. Bhd., Aisyah Rahman, Daniel Raj, Mei Ling"])
d("CRM-B1","CRM-02",4,"bug","A plan step refused for a missing person cannot be put right",
  "A step with Assignment Default User and nobody under Assigned To is refused, which is right. When the person is then chosen, the cell shows the name but stays marked 'Please fill in Assigned To', and the plan is refused again and again, also after the step is changed to Ask at Launch.",
  "As soon as the person is chosen, the plan can be saved.",
  "Activity Plans > New; name; Add a row: summary, type, Assignment Default User; Submit (refused); choose yourself under Assigned To; Submit: refused again. Only deleting the row and typing it again with the person at once helps.",
  "The rule 'Show assignee for Default User' (6ab21129805aef703286eb85) makes Assigned To required in the table since 24 Dec 04:22; HAP does not clear this error in a table row when the person cell is filled. The check itself is right; the way out is missing. Not proven inside HAP.",
  "Activity Plans, table Activities To Create (6ab0d0897d58b0f449316ca8); rule 6ab21129805aef703286eb85 on Activity Plan Steps","Travis (rule change D3-05); platform",
  "A manager who forgets the person once is stuck and has to type the step again.",["shots/crm/c02-4k.jpg","shots/crm/c02-8b.jpg","shots/crm/c02-8d.jpg"])
d("CRM-B2","CRM-01",5,"bug","Negative days and months are accepted",
  "Days to rot on a stage takes -1 and -2, # Months on a recurring plan takes -3 and -1, both without a message.",
  "Refused, as the Invoicing Target and the Schedule of an activity type are. Odoo refuses a negative number of months (crm_recurring_plan.py:17).",
  "Stages > a stage of your own > Days to rot -1 > Save.",
  "The fields have a minimum of 0, but the switch that makes it count (checkrange) is not on: Days to rot 6aacb148e54d2a34fa4e403e, # Months on Recurring Plans. The same holds for Default Duration and Default Reminder on Activity Types and Reminder on Activities.",
  "Stages, Recurring Plans (field settings)","Teh Li Wei","Small: a wrong number stops the waiting alert of a stage or makes a plan senseless.",["rows d64f5a3b, 646d564d","shots/crm/c01-9.jpg"])
d("CRM-G1","CRM-01",12,"gap","A stage, a source or an activity plan made by mistake can never be taken away",
  "Delete is off on these lists on purpose, but they have no Archive button either; the field Active of a plan is hidden.",
  "The recorded rule is 'archived or renamed, not deleted' (BUSINESS-RULES.md N02); so there must be a way to archive them, or to delete one that nothing uses, as Odoo allows.",
  "Open my stage or plan: neither Delete under ... nor Archive.",
  "Feature switches Delete and Batch delete are off (N02, 24 Dec); Stages and Sources have no Active field, Activity Plans have one (6ab0cfa4bd43f55762c7861b) that is hidden and has no button.",
  "Stages, Sources, Activity Plans","Travis (N02); Teh Li Wei (fields)","A typing mistake stays as a column on everybody's board or as a plan everybody is offered.",["shots/crm/c01-12.jpg"])
d("CRM-G2","CRM-01",2,"gap","One person can be in two sales teams without a word",
  "I was a member of both test teams at once; no warning, and the first membership stayed.",
  "Odoo allows one team per person unless the setting for several is on: it warns and ends the other membership (sales_team/models/crm_team.py:163-182, crm_team_member.py:191-213).",
  "Put the same person under Members of two teams.","Nothing checks it: Sales Teams has no rule and no workflow for Members.",
  "Sales Teams > Members (6aad0f72bd43f55762c7580f)","Teh Li Wei","An opportunity then takes the oldest of the person's teams, so team reports can be wrong.",["rows 2fd84f1b, 11202197"])
d("CRM-G3","CRM-02",4,"gap","The note of a plan step has no place on the plan",
  "The table of steps has no column for the Note, and a row offers only Delete, so it cannot be opened.",
  "Odoo opens a step with its note (mail_activity_plan_template.py, field note).",
  "Activity Plans > a plan > row menu of a step.","The table Activities To Create shows seven columns without Note and rows without a detail window; the list Activity Plan Steps is hidden from the menu.",
  "Activity Plans (6ab0d0897d58b0f449316ca8)","Teh Li Wei","Instructions for an activity cannot be planned by a user.",["shots/crm/c02-4o.jpg"])
d("CRM-B3","CRM-03",8,"bug","Sum of Orders includes the tax",
  "After an order of 6,000.00 plus 480.00 tax the opportunity shows Expected Revenue 6,000.00 and Sum of Orders RM 6,480.00.",
  "6,000.00: Odoo adds up the untaxed total of the confirmed orders (sale_crm/models/crm_lead.py:11, 15-28), the same basis as Expected Revenue.",
  "Confirm any taxed order of an opportunity and read both fields.","The roll-up 6b2baab64c38d63d3e819147 adds up Total (MYR) instead of Untaxed Amount (MYR). Its own help text says 'with tax'; no note records this as a choice.",
  "Leads > Sum of Orders","Casimir","A manager who compares expected and sold sees 8 % too much.",["S00666","shots/crm/CRM-03-8.jpg"],False)
N.append("Campaign Identifier says 'Generated from campaign name' and stays empty (known: 25-crm.md §0 no. 18 'nothing fills it').")
N.append("A minimum that does not count because its range switch is off was found on 23 number fields in the app: 9 in master, 7 in wms, 5 in crm, 1 in sales, 1 in finance.")

d("CRM-G4","CRM-04",7,"gap","A salesperson in no team leaves the opportunity without a sales team",
  "With me in no team, Sales Team is empty on the new form and stays empty after saving; the same for the quotation made from it.",
  "Odoo always finds one: the person's team, else the first team of the company (sales_team/models/crm_team.py:17-81).",
  "Take yourself out of every team and make an opportunity.","The form's lookup (6b2abda2bb0a1fd6d9c229d6) and the workflow 'CRM - An opportunity belongs to its salesperson' (6b2abd6cffa867db918b6045) only search teams the person is in or leads; there is no last branch for everybody else.",
  "Leads > Sales Team","Casimir","Such deals are missing in every view and report by team.",["rows 272797aa, e4771c0e","shots/crm/c04-7.jpg"])
d("CRM-G5","CRM-05",2,"gap","A prospect's address, job position and website cannot be noted",
  "Extra Info has only campaign, team, medium, source and Referred By. The contact made with the first quotation has no address.",
  "Odoo's opportunity has street, city, state, country, ZIP, job position and website and gives them to the new contact (crm_lead.py:2035-2068).",
  "Leads > New Opportunity without a contact > Extra Info.","The fields do not exist. Known since September: 25-crm.md §0 no. 15 'Leads lacks the Extra Info address and contact fields - Stands'; Company Name and Contact Name were added on 23 Dec.",
  "Leads","Casimir / Teh Li Wei","The salesperson types the address into the notes and again into the contact; and today the contact cannot be edited because of the known rule SALES-01.",["shots/crm/CRM-05-2.jpg"])
N.append("A person made from an opportunity (TEST UAT CRM Aisyah Rahman) cannot be edited: 'This company has contacts of its own ...' - same cause as SALES-01, contact rule.")
