#!/usr/bin/env python3
"""writes flows/crm.json (stage 1 of the crm test lead)"""
import json, os
R = os.path.dirname(os.path.abspath(__file__))
F = []
def flow(id, name, who, goal, kind, start, steps, covers, basis):
    F.append({"id": id, "name": name, "who": who, "goal": goal, "kind": kind, "start": start,
              "steps": [{"no": n + 1, "do": s[0], "where": s[1], "expect": s[2], "type": s[3]} for n, s in enumerate(steps)],
              "covers": covers, "basis": basis})
ME = "Boon Hong Chai (Travis)"

flow("CRM-01", "Set up a sales team, a stage and the pick lists", "Sales manager",
 "A manager prepares the team with its target, a stage of its own and the lists salespeople pick from, and retires what is no longer used.", "setup",
 ["No TEST UAT CRM record in these lists", ME + " is in no sales team yet"],
 [
  ("Make the team TEST UAT CRM Klang Valley team: Team Leader and Members " + ME + ", Invoicing Target 20,000", "CRM > Configuration > Sales Teams > New",
   "Saved and listed with the leader, the member, target RM 20,000.00, Accept Emails From Everyone and Active ticked.", "normal"),
  ("Make a second team, TEST UAT CRM Penang team, with the same person as member; afterwards take the person out of it again", "CRM > Configuration > Sales Teams > New",
   "The app says that the person is in another team already, or takes them out of the first one: one person, one team is Odoo's normal setting. After the correction the second team has no member.", "refusal"),
  ("Change the target of the first team to -500 and save", "Sales Teams > TEST UAT CRM Klang Valley team",
   "Refused with a message at the field; the target stays RM 20,000.00.", "refusal"),
  ("Add the stage TEST UAT CRM Negotiation for the Klang Valley team only: Sequence 4, Days to rot 1, Requirements 'The customer has the final price'", "CRM > Configuration > Stages > New",
   "Listed between Proposition (3) and Won (70). The Pipeline board gets a column for it in the same place.", "normal"),
  ("Give the stage -1 days to rot and save", "Stages > TEST UAT CRM Negotiation", "Refused with a message at the field; it stays 1.", "refusal"),
  ("On an empty new opportunity choose Sales Team Klang Valley and open the list of stages; choose Penang and open it again; close the form without saving", "Leads > New Opportunity",
   "With Klang Valley the list holds TEST UAT CRM Negotiation next to the common stages; with Penang it does not.", "normal"),
  ("Add one entry to each list: tag TEST UAT CRM Repeat buyer (Green), campaign TEST UAT CRM Year-end fair (Responsible: me), medium TEST UAT CRM Fair booth, source TEST UAT CRM Fair visitor, lost reason TEST UAT CRM Chose a competitor, recurring plan TEST UAT CRM Quarterly (3 months)", "CRM > Configuration > CRM Tags, Campaigns, Mediums, Sources, Lost Reasons; Recurring Plans",
   "All six are saved and listed. The campaign's Campaign Identifier is filled from its name.", "normal"),
  ("Add the tag, the campaign, the medium and the source a second time with exactly the same name", "same lists", "Each one is refused with a message about the name; nothing stands there twice.", "refusal"),
  ("Give the recurring plan -3 months and save", "Recurring Plans > TEST UAT CRM Quarterly", "Refused; it stays 3.", "refusal"),
  ("Press Archive on the campaign, the medium, the lost reason, the Penang team and the recurring plan", "their records",
   "Each asks first, then leaves the main list, stands under Archived and offers Unarchive only. On a new opportunity none of them can be picked any more (campaign, medium, lost reason, team).", "automation"),
  ("Press Unarchive on all five", "their Archived views", "All five are back in the main list, offer Archive again and can be picked on a new opportunity.", "automation"),
  ("Look for a way to take away a stage, a source or a tag that was made by mistake (menus only; take nothing away)", "Stages, Sources, CRM Tags",
   "What no opportunity uses can be deleted or archived. Recorded: Delete is off on Stages and Sources on purpose, these lists are 'archived or renamed'; then there must be a way to archive them.", "normal"),
 ],
 ["Sales Teams", "Stages", "CRM Tags", "Campaigns", "Mediums", "Sources", "Lost Reasons", "Recurring Plans",
  "Sales Teams: Archive, Unarchive (buttons)", "Campaigns: Archive, Unarchive (buttons)", "Mediums: Archive, Unarchive (buttons)", "Lost Reasons: Archive, Unarchive (buttons)", "Recurring Plans: Archive, Unarchive (buttons)",
  "A stage kept for one team is offered only there (setting N68)", "Archived records are not offered (setting N05)", "Unique names of tags, campaigns, mediums, sources"],
 "addons/sales_team/models/crm_team.py:96-100,163-182; crm_team_member.py:191-213 (one team per person); crm/models/crm_stage.py:21-36; crm_lead.py:133 (a used stage cannot be deleted), :1055; crm_lead_views.xml:18-21; utm/models/utm_campaign.py:16,37-43 (identifier from the name); utm_medium.py:19-28 and utm_source.py:13-30 (names are unique; Odoo numbers a second one, here it is refused as recorded in 25-crm.md §8 no. 14); sales_team/models/crm_tag.py:18; crm_recurring_plan.py:17; nocoly/BUSINESS-RULES.md N02, N05, N06, N68; worksheets/25-crm.md §8")

flow("CRM-02", "Set up the follow-up work: activity types and plans", "Sales manager",
 "A manager decides which kinds of follow-up exist, what they fill in by themselves, and which series of activities belongs to a new customer, a quotation or a contact.", "setup",
 ["No TEST UAT CRM record in Activity Types and Activity Plans"],
 [
  ("Add the type TEST UAT CRM Send offer: Default Summary 'TEST UAT CRM send the offer', Schedule 2 Days, Delay Type After Previous Activity Deadline, Default User me, Model Lead", "Activities > Activity Types > New", "Saved and listed with these values.", "normal"),
  ("Add the type TEST UAT CRM Site visit: Default Summary 'TEST UAT CRM visit the customer', Schedule 3 Days, Default Note 'Take the sample chairs', Chaining Type Trigger Next Activity, Next Activity TEST UAT CRM Send offer, Model Lead", "Activities > Activity Types > New", "Saved and listed; Next Activity shows TEST UAT CRM Send offer.", "normal"),
  ("Set Schedule to -1 on the first type and save", "Activity Types > TEST UAT CRM Send offer", "Refused; it stays 2.", "refusal"),
  ("Make the plan TEST UAT CRM New customer plan (Model Lead) with four steps: 'TEST UAT CRM prepare the file' To-Do, 2 Days Before Plan Date; 'TEST UAT CRM welcome call' Call, 1 Day After; 'TEST UAT CRM follow-up call' Call, 1 Week After; 'TEST UAT CRM follow-up call' Call, 1 Month After, Default User me, Note 'Ask for a referral'; the first three Ask at Launch", "Activities > Activity Plans > New",
   "Saved with four steps, in this order, with the right type, interval, unit and trigger. Two steps may carry the same summary.", "normal"),
  ("Add a step with Assignment Default User and leave Assigned To empty; save", "the plan, table Activities To Create", "Refused: Assigned To is required for a default user. Nothing is saved.", "refusal"),
  ("Add a step with Interval -1; save", "the plan, table Activities To Create", "Refused with a message; nothing is saved.", "refusal"),
  ("Correct the plan: add a fifth step 'TEST UAT CRM wrong step', save, then delete that row and save", "the plan", "The plan has five steps, then four again; the others are unchanged.", "normal"),
  ("Make the plan TEST UAT CRM After the quotation (Model Order: 'TEST UAT CRM ask about the quotation', Call, 3 Days After) and the plan TEST UAT CRM Keep in touch (Model Contact: 'TEST UAT CRM quarterly visit', To-Do, 3 Months After)", "Activities > Activity Plans > New", "Both are saved, each for its own kind of document.", "normal"),
  ("Add the type TEST UAT CRM Old type and untick its Active; then open the list of types on an empty new activity (save nothing)", "Activity Types; Activities > New", "The type is no longer offered for a new activity.", "normal"),
  ("Look for a way to retire a plan that is no longer used (menus and form only; take nothing away)", "Activity Plans > TEST UAT CRM Keep in touch", "The plan can be archived or deleted and is then no longer offered.", "normal"),
 ],
 ["Activity Types", "Activity Plans", "Activity Plan Steps", "Show assignee for Default User (rule)"],
 "addons/mail/models/mail_activity_type.py:56 (chaining) and _get_date_deadline (delay); mail_activity_plan.py:25 (active); mail_activity_plan_template.py:77 (default user needs a person), :121-129; nocoly/BUSINESS-RULES.md D3-05, N02; TEST-RUN-2026-12.md P4-1")

flow("CRM-03", "From the first call to a won deal", "Salesperson",
 "A known customer asks for something; the salesperson notes it, qualifies it, quotes from the opportunity, wins it, and the figures of the opportunity follow the order.", "main",
 ["CRM-01 done (team, tag, campaign, medium, source)", "Customer TEST UAT CRM Seri Ampang Sdn. Bhd. and service TEST UAT CRM office layout service (RM 1,000.00, sales tax 8% S): made in step 1"],
 [
  ("Make the customer (company, uat.crm.ampang@example.com, +60 3-5555 0181, 12 Jalan Ampang, 50450 Kuala Lumpur) and the service (type Service, price 1,000.00, tax 8% S)", "Contacts > New; Products > New", "Both are saved with these values.", "cross-module"),
  ("Make the opportunity TEST UAT CRM office chairs for Seri Ampang: Contact = the customer, Expected Revenue 5,000, Expected Closing 2027-01-20, the tag, 2 stars, the campaign, the medium, the source, Referred By 'Mr Tan'", "Leads > New Opportunity",
   "Choosing the contact fills in its Email and Phone and takes Company Name and Contact Name off the form. Salesperson is me, Sales Team is TEST UAT CRM Klang Valley team (my team), Stage is New. Saved: it stands in My Pipeline and Pipeline under New.", "normal"),
  ("Write down what was said on the phone as a comment on the opportunity", "the opportunity, Comments", "The comment stands there with my name and the time. Nobody else gets a message.", "normal"),
  ("Press Qualified", "the opportunity", "Stage Qualified, still open, Probability 40 % (recorded choice: a fixed percentage per button); the card stands in column Qualified.", "automation"),
  ("Press Proposition", "the opportunity", "Stage Proposition, Probability 70 %.", "automation"),
  ("Press New Quotation and confirm with Make Quotation", "the opportunity",
   "Within a minute one quotation: Customer Seri Ampang, Opportunity this one, Salesperson me, Sales Team, tag, campaign, medium and source of the opportunity, Source Document = its name, Expiration today + 30 days, Status Quotation. The opportunity shows Quotations 1 and lists the quotation under Orders.", "cross-module"),
  ("Open the quotation from the opportunity and add 6 x the service", "Leads > Orders (list on the opportunity) > Order Lines", "Untaxed 6,000.00, tax 480.00, total 6,480.00.", "cross-module"),
  ("Confirm the quotation, then look at the opportunity", "Orders > Confirm; the opportunity",
   "Status Sales Order. On the opportunity within a minute: Quotations gone, Sales Orders 1, Expected Revenue raised from 5,000.00 to 6,000.00, Sum of Orders 6,000.00 (Odoo: the untaxed total of the confirmed orders). The stage does not move by itself.", "automation"),
  ("Press Won and confirm", "the opportunity", "Stage Won, Probability 100 % and greyed, Closed On is now. Won and Lost are no longer offered. The card stands in column Won.", "automation"),
  ("Open the customer", "Contacts > TEST UAT CRM Seri Ampang Sdn. Bhd.", "Opportunity Count is 1 and the customer's opportunities can be opened from there.", "cross-module"),
 ],
 ["Leads", "Qualified (button)", "Proposition (button)", "New Quotation (button)", "Won (button)", "Views My Pipeline and Pipeline",
  "CRM - A confirmed order raises the expected revenue (automation, on Orders)", "Quotations show when there are some (rule)", "Orders show when there are some (rule)", "The list of orders shows when there are some (rule)", "The names of an opportunity without a contact (rule)", "The probability of a closed opportunity stays (rule)"],
 "addons/crm/models/crm_lead.py:301-314 (team), :497,516 (email, phone), :829-860, :1127-1151 (won); sale_crm/models/crm_lead.py:11 and :15-28 (Sum of Orders = untaxed), :77-95 (what the quotation takes), :103-111 (raised revenue); sale/models/sale_order.py:368; crm/models/res_partner.py:26-60, views/res_partner_views.xml:11-19; worksheets/25-crm.md §3.2, §4 no. 2")

flow("CRM-04", "Hand out enquiries nobody has taken", "Sales manager",
 "Enquiries that came in without a salesperson are found, quoted if it is urgent, and given to somebody, who then owns them in the right team.", "main",
 ["CRM-01 done: " + ME + " leads and belongs to TEST UAT CRM Klang Valley team", "This flow takes the person out of the team at the end, so that orders of other tests no longer get this team"],
 [
  ("Make the opportunity TEST UAT CRM enquiry from the website: Salesperson emptied, Company Name TEST UAT CRM Walk-in Trading, Expected Revenue 1,800, no contact", "Leads > New Opportunity",
   "Saved without a salesperson and without a team. It stands in Pipeline, not in My Pipeline.", "normal"),
  ("Find all opportunities without a salesperson", "Leads > All Opportunities, filter", "The list can be filtered on 'no salesperson' and shows this one (Odoo: filter Unassigned).", "normal"),
  ("Press New Quotation... on it and confirm", "the opportunity", "Within a minute a company contact TEST UAT CRM Walk-in Trading and one quotation for it. The quotation has me as Salesperson, because I pressed the button.", "automation"),
  ("Give the opportunity to me: Salesperson " + ME, "the opportunity", "Within a minute its Owner is me and its Sales Team is TEST UAT CRM Klang Valley team; it stands in My Pipeline.", "automation"),
  ("Choose TEST UAT CRM Penang team by hand", "the opportunity, Extra Info", "The team stays as chosen; nothing puts the old one back.", "normal"),
  ("Leave the person as Team Leader but take them out of Members; make TEST UAT CRM enquiry by phone without a salesperson and give it to me", "Sales Teams; Leads", "It takes the team the person leads: TEST UAT CRM Klang Valley team.", "automation"),
  ("Take the person out as Team Leader too; open a new opportunity", "Sales Teams; Leads > New Opportunity", "A salesperson who is in no team still gets a team: Odoo takes the first team of the company. The team list on the opportunity is not left empty without a word.", "normal"),
 ],
 ["CRM - An opportunity belongs to its salesperson (automation)", "New Quotation... (button), nobody assigned", "Views Pipeline, My Pipeline, All Opportunities", "Sales Teams"],
 "addons/crm/models/crm_lead.py:301-314; sales_team/models/crm_team.py:17-81 (default team); crm_lead_views.xml:995 (filter Unassigned); sale_crm/models/crm_lead.py:93-94")

flow("CRM-05", "An enquiry from somebody new becomes a customer", "Salesperson",
 "Somebody who is not a contact yet asks for an offer; with the first quotation the company and the person become contacts, and nobody is made twice.", "main",
 ["No contact with these names or emails", "The contacts are made by the flow"],
 [
  ("Make TEST UAT CRM counter for Kopi Kita: no Contact; Company Name TEST UAT CRM Kopi Kita Sdn. Bhd., Contact Name TEST UAT CRM Aisyah Rahman, uat.crm.aisyah@example.com, +60 12-555 0182, Expected Revenue 3,000, Notes 'Wants a counter and shelves by March'", "Leads > New Opportunity",
   "Saved. New Quotation... is offered, New Quotation is not. Contact With This Email is not shown: nobody has this email.", "normal"),
  ("Note the prospect's address, job position and website", "the opportunity, Extra Info", "There are fields for them, and they go to the contact later (Odoo: Company and Contact Information).", "normal"),
  ("Press New Quotation... and close the window without confirming", "the opportunity", "Nothing is made: no quotation, no contact.", "refusal"),
  ("Press New Quotation... again, leave Contact empty and confirm", "the opportunity",
   "Within a minute one company contact TEST UAT CRM Kopi Kita Sdn. Bhd. and under it the person TEST UAT CRM Aisyah Rahman with the email, the phone and the notes, Salesperson me. The opportunity's Contact is the person. One quotation for the person, linked to the opportunity; Quotations 1.", "automation"),
  ("Make TEST UAT CRM stools for Kopi Kita with the same Company Name, Contact Name TEST UAT CRM Daniel Raj, uat.crm.daniel@example.com; press New Quotation... and confirm", "Leads", "Daniel is added under the company that is there already; there is still only one TEST UAT CRM Kopi Kita Sdn. Bhd.", "automation"),
  ("Make TEST UAT CRM sign board without a contact and type Aisyah's email", "Leads > New Opportunity", "Within a minute Contact With This Email shows TEST UAT CRM Aisyah Rahman.", "automation"),
  ("Press New Quotation... on it", "the opportunity", "The window proposes Aisyah as Contact. After confirming the quotation is hers and no new contact is made.", "automation"),
  ("Make TEST UAT CRM one lamp with only a Contact Name, TEST UAT CRM Mei Ling; press New Quotation... and confirm", "Leads", "One person contact without a company is made and gets the quotation.", "automation"),
  ("On a new opportunity type the email 'aisyah-at-example' and the phone '12', then submit", "Leads > New Opportunity", "Both are refused with a message at the field; nothing is saved.", "refusal"),
 ],
 ["New Quotation... (button)", "CRM - An opportunity knows the contact with its email (automation)", "A contact with this email exists already (rule)", "The names of an opportunity without a contact (rule)", "Contacts made from an opportunity"],
 "addons/crm/models/crm_lead.py:1970-1983 (known contact), :1985-2010 (company and person), :2035-2068 (what goes to the contact); sale_crm/wizard/crm_opportunity_to_quotation.py:26-58; worksheets/14-crm-conformance.md §3 (address fields missing)")

flow("CRM-06", "The same enquiry comes in twice", "Salesperson",
 "The salesperson sees that an enquiry is there already, puts the two together or closes one, and removes one made by mistake.", "exception",
 ["CRM-03 done (opportunity for Seri Ampang)", "CRM-05 done (opportunities for Kopi Kita)"],
 [
  ("Make TEST UAT CRM chairs again, second call for the Contact Seri Ampang", "Leads > New Opportunity", "As soon as the contact is chosen, Similar Leads lists TEST UAT CRM office chairs for Seri Ampang with stage and revenue. It can be saved all the same.", "normal"),
  ("Open the older opportunity", "Leads", "It shows the new one under Similar Leads too: the warning works both ways.", "normal"),
  ("Make TEST UAT CRM counter, by email without a contact, with Aisyah's email", "Leads > New Opportunity", "Similar Leads shows the opportunity for Kopi Kita with the same email.", "normal"),
  ("Make TEST UAT CRM counter, by phone without a contact and an email, with Aisyah's phone number", "Leads > New Opportunity", "Similar Leads shows the opportunity for Kopi Kita with the same phone number.", "normal"),
  ("On an empty new opportunity choose the company TEST UAT CRM Kopi Kita Sdn. Bhd. as Contact; close without saving", "Leads > New Opportunity", "Similar Leads shows the opportunities of its people Aisyah and Daniel (same company).", "normal"),
  ("Put the two opportunities of Seri Ampang together", "Leads > All Opportunities, both ticked", "One opportunity stays with the orders, activities, notes and tags of both (Odoo: Merge).", "normal"),
  ("If they cannot be merged: press Lost on the second call with the note 'Same as the first enquiry'", "the opportunity", "It leaves the pipeline and stands in Lost; the first one is untouched.", "normal"),
  ("Plan a call on TEST UAT CRM counter, by phone, then delete this opportunity, which was made by mistake", "Leads, row menu", "It asks first; the opportunity goes to the Recycle Bin, and its planned call does not stay behind in My Activities.", "automation"),
 ],
 ["Similar Leads", "show child table (rule)", "Lost (button)", "Deleting an opportunity"],
 "addons/crm/models/crm_lead.py:624-678 (same email domain, same company, same phone; lost ones too), :1524-1595 and wizard/crm_merge_opportunities.py (merge); crm_lead_views.xml:37-45; mail/models/models.py:46-60 (activities go with the record)")

flow("CRM-07", "A deal is lost, then the customer comes back", "Salesperson",
 "A deal is closed as lost with a reason and a note, stays out of the pipeline, is reported, and is opened again when the customer returns.", "exception",
 ["CRM-01 done (lost reason)", "Customer of CRM-03"],
 [
  ("Make TEST UAT CRM meeting room tables for Seri Ampang, RM 3,500, closing 2027-02-10; press Proposition", "Leads", "Proposition, 70 %.", "normal"),
  ("Press Lost, read the window, cancel it", "the opportunity", "The window asks for Lost Reason and Closing Note. After Cancel nothing has changed.", "refusal"),
  ("Press Lost with the reason TEST UAT CRM Chose a competitor and the note '10 % cheaper, delivery in one week'", "the opportunity", "Lost, no longer active, Probability 0, Closed On is now, reason and note are kept. It leaves My Pipeline, Pipeline and Forecast and stands in Lost under this reason.", "automation"),
  ("Look for it in All Opportunities", "Leads > All Opportunities", "It is not listed among the live opportunities, or it is marked as lost (Odoo leaves archived ones out).", "normal"),
  ("Open it from Lost", "Leads > Lost", "Stage and Probability are greyed. Won, Lost, the stage buttons and New Quotation are not offered; Restore is.", "refusal"),
  ("On a new order look for it under Opportunity; close without saving", "Orders > New, Other Info", "It is not offered; open opportunities are.", "cross-module"),
  ("Press Restore", "the opportunity", "Open again in stage Proposition and back on the boards; Lost Reason and Closed On are empty. Probability: Odoo works it out again, so it is above 0; recorded difference: it stays as it was.", "automation"),
  ("Press Lost again and confirm with nothing filled in", "the opportunity", "Accepted: the reason is optional. It stands in Lost without a reason.", "normal"),
  ("Press Restore, then Won", "the opportunity", "Won, 100 %, Closed On is now, no lost reason, in column Won.", "automation"),
 ],
 ["Lost (button)", "Restore (button)", "Won (button)", "View Lost", "A restored opportunity drops its lost reason (automation)", "Stage is fixed on a lost opportunity (rule)", "The probability of a closed opportunity stays (rule)", "Lost Reason shows on an open or lost opportunity (rule)", "Closing Note shows on an open or lost opportunity (rule)", "Archived records are not offered (setting N05)"],
 "addons/crm/wizard/crm_lead_lost.py:15-39; crm/models/crm_lead.py:1101-1125; crm_lead_views.xml:9-21, :1010 (lost = archived); worksheets/25-crm.md §3.5, §4 no. 2 and 4, §8 no. 8 and 13; BUSINESS-RULES.md N69")

flow("CRM-08", "Moving deals by hand, a won deal falls through, wrong values", "Salesperson",
 "Deals are moved on the board and on the form, forward and back; a won deal and its order fall through; wrong values are refused.", "exception",
 ["CRM-01 done (two teams, own stage)", "Customer and service of CRM-03"],
 [
  ("Make TEST UAT CRM reception desk for Seri Ampang, RM 2,400, Sales Team Klang Valley; drag its card from New to Qualified", "Leads > Pipeline", "Stage Qualified is stored and stays after a reload. Probability: Odoo works it out again at every move; recorded difference: only the buttons set it.", "normal"),
  ("Choose the stage TEST UAT CRM Negotiation on the form", "the opportunity", "Stored; the card stands in that column. The alert for an opportunity that waits too long has started and waits 1 day (run history); it writes to the salesperson only if the opportunity is still there then.", "automation"),
  ("Change its Sales Team to TEST UAT CRM Penang team", "the opportunity, Extra Info", "The stage of the other team does not stay: the opportunity goes to a stage its new team has, or the change is refused.", "automation"),
  ("Choose the stage Won on the form", "the opportunity", "Within a minute it is won: Probability 100, Closed On is now, no Won or Lost button.", "automation"),
  ("Add a quotation with one line of the service (RM 1,000.00), confirm it, then cancel that order; look at the opportunity each time", "New Quotation; Orders > Confirm, Cancel", "Sales Orders 1 and Sum of Orders 1,000.00 (before tax), then no sales order and a sum of 0.00. Expected Revenue stays 2,400.00 (an order worth less does not lower it).", "cross-module"),
  ("The customer withdraws: choose the stage Proposition again", "the opportunity", "Within a minute it is open again, Closed On is empty, Won and Lost are offered. Probability is below 100 again (Odoo); recorded difference: it stays as it was.", "automation"),
  ("Press New", "the opportunity", "Stage New, Probability 10 %, open.", "automation"),
  ("Try Probability 120, then Expected Revenue -100, then an empty Opportunity name", "the opportunity", "Each is refused with a message at the field and nothing is saved.", "refusal"),
 ],
 ["View Pipeline (dragging a card)", "New (button)", "A won stage wins the opportunity; leaving it reopens it (automation)", "Lead Rotting Alert (automation, its start)", "Quotations, Sales Orders and Sum of Orders after a cancelled order"],
 "addons/crm/models/crm_lead.py:254 (probability 0-100), :353-357 (stage follows the team), :393-401 (rotting), :829-860 (won stage); sale_crm/models/crm_lead.py:15-28,103-111; worksheets/25-crm.md §3.4, §4 no. 2; TEST-RUN-2026-12.md F16")

flow("CRM-09", "Calls and to-dos on an opportunity", "Salesperson",
 "The salesperson plans what to do next, sees every day what is due, moves it, does it or drops it, and is reminded in time.", "main",
 ["CRM-02 done (activity types)", "Opportunity TEST UAT CRM counter for Kopi Kita (CRM-05)", "Every activity is assigned to " + ME],
 [
  ("Press Schedule Activity and choose the type TEST UAT CRM Site visit", "the opportunity", "The type fills in the rest: Summary 'TEST UAT CRM visit the customer', Due Date today + 3 days, the note 'Take the sample chairs'. The opportunity is filled in already. Save it.", "normal"),
  ("Plan a Call 'TEST UAT CRM call about the counter' for 29 Dec 2026 10:00", "the opportunity > Schedule Activity", "Saved as Scheduled on the opportunity. I get one in-app notice with this date. Two minutes later the due date is still 29 Dec 10:00.", "automation"),
  ("Look for the call in the lists", "Activities > My Activities, Today, Overdue, Upcoming, All", "It stands in My Activities, All and Upcoming, not in Today and not in Overdue.", "normal"),
  ("Press Reschedule and choose 30 Dec 2026 15:00", "the activity", "Due Date is 30 Dec 15:00 and stays so.", "normal"),
  ("Look at the opportunity's card on the board", "Leads > Pipeline and My Pipeline", "The card tells that something is planned and whether it is late (Odoo: the clock and the coloured bar).", "normal"),
  ("Press Mark Done on the call", "the activity", "It asks first; Status Done, Done Date today; it moves from Upcoming to Done and offers no more buttons. The outcome of the call can be written down with it (Odoo: feedback, logged on the opportunity).", "automation"),
  ("Press Mark Done on the site visit, whose type triggers a next activity", "the activity", "The next activity 'TEST UAT CRM send the offer' is planned by itself on the same opportunity, due 2 days after the deadline of the visit.", "automation"),
  ("Plan a To-Do 'TEST UAT CRM bring the catalogue' and press Cancel on it", "Activities", "It asks 'Cancel this activity?'; Status Cancelled; it is no longer in Today or Upcoming.", "automation"),
  ("Plan a To-Do 'TEST UAT CRM ring back' that is due in about 25 minutes and wait", "Activities > New", "One in-app reminder before it is due (the live setting is 15 minutes before; the workflow's own text says 09:00 on the due date).", "automation"),
  ("Plan something of my own, 'TEST UAT CRM tidy the showroom', with About empty; then on an empty new activity choose each kind under About (save nothing)", "Activities > New", "Saved without a document. Each kind shows only its own field: Lead, Order, Invoice, Contact, Purchase Order, Task, Employee, Applicant.", "normal"),
  ("Submit an activity without a summary and without anybody assigned", "Activities > New", "Refused with a message at both fields; nothing is saved.", "refusal"),
 ],
 ["Activities", "Activity Types", "Schedule Activity (button)", "Reschedule (button)", "Mark Done (button)", "Cancel (button)", "Views My Activities, Overdue, Today, Upcoming, Done, All",
  "Notify Activity Assignee (automation)", "Activity Due Reminder (automation)", "Activities - A meeting is due when it starts (automation, must leave calls alone)", "About: Lead, Order, Invoice, Contact, Purchase Order, Task, Employee, Applicant, chosen (rules)"],
 "addons/mail/models/mail_activity.py:153-181 (today, overdue, planned), :184-193 (what a type fills in), :483-560 (done, feedback, next activity), :648 (cancel), :843-859; crm_lead_views.xml:558 and :593 (activity bar and clock on the card)")

flow("CRM-10", "Meetings with a customer", "Salesperson",
 "A visit is planned with a start and an end, stands in the calendar, is moved, held or dropped, and the calendar follows.", "main",
 ["Opportunity TEST UAT CRM counter for Kopi Kita (CRM-05)", "The event goes into the calendar of " + ME + " only"],
 [
  ("Press Schedule Activity and choose the type Meeting", "the opportunity", "The form asks for Meeting Start and End, All Day, Location, Reminder and the video link, and shows the Duration; Due Date and Status are not asked for.", "normal"),
  ("Give an end before the start", "same window", "Refused; the meeting is not saved.", "refusal"),
  ("Save 'TEST UAT CRM visit Kopi Kita', 29 Dec 2026 10:00 to 11:30, Location 'Kopi Kita, Bangsar', Reminder 30", "same window", "Duration 1.5 hours. Due 29 Dec 10:00, so it stands in Upcoming. An event with the same name, time and place is in my calendar.", "automation"),
  ("Move it to 30 Dec 2026 14:00 to 15:00 on its form", "the activity", "The due date follows to 30 Dec 14:00, and so does the event in the calendar.", "automation"),
  ("Press Reschedule on the meeting", "the activity", "It asks for the new time and moves start, end, due date and event together.", "normal"),
  ("Plan 'TEST UAT CRM showroom day', all day on 31 Dec 2026", "the opportunity > Schedule Activity", "Duration is not shown; saved; the calendar has a whole-day event.", "normal"),
  ("Press Cancel on the showroom day", "the activity", "Status Cancelled, and the event leaves the calendar.", "automation"),
  ("Press Mark Done on the visit", "the activity", "Status Done, Done Date today, in the view Done.", "automation"),
 ],
 ["Activities (meetings)", "Create Calendar Event for Meeting Activity (automation)", "Activities - A meeting is due when it starts (automation)", "Show meeting details for Meeting activities (rule)", "All Day Meeting (rule)", "Reschedule, Cancel, Mark Done (buttons) on a meeting"],
 "addons/calendar/models/mail_activity.py:15-35 (activity and event move together), :37-54, :66-70 (cancelling removes the event); crm/models/crm_lead.py:1266-1295")

flow("CRM-11", "Start an activity plan", "Salesperson",
 "One click plans the whole series of follow-ups for a new customer, after a quotation or for a contact, each on the right day.", "main",
 ["CRM-02 done (three plans)", "Opportunity and quotation of Kopi Kita (CRM-05)", "Customer Seri Ampang (CRM-03)"],
 [
  ("Press Apply Activity Plan and open the list of plans", "the opportunity TEST UAT CRM counter for Kopi Kita", "Only plans for opportunities are offered, not those for orders, contacts or employees. Choosing one shows its four steps in the preview.", "normal"),
  ("Submit without a plan; then start a plan from the list of launches without saying what it is for", "same window; Activity Plan Launches > New", "Both are refused: a plan is required; 'Choose what this plan is for.'", "refusal"),
  ("Submit TEST UAT CRM New customer plan with Plan Date 31 Jan 2027, Responsible me", "same window",
   "Within a minute four activities on the opportunity, all Scheduled and assigned to me: prepare the file 29 Jan 2027, welcome call 1 Feb 2027, follow-up call 7 Feb 2027, follow-up call 28 Feb 2027 with the note 'Ask for a referral'.", "automation"),
  ("Read back the launch", "Activity Plan Launches", "Status Completed, Created Count 4, Failed Count 0, the four activities listed.", "automation"),
  ("Change the first follow-up call of the plan from 1 to 2 weeks", "Activity Plans", "Saved. The activities made before keep their dates.", "normal"),
  ("On the quotation of Kopi Kita press Launch Plan and choose TEST UAT CRM After the quotation, Plan Date today", "Orders > Launch Plan", "One call about this order, due in 3 days; it stands on the order and in My Activities with the order's number.", "cross-module"),
  ("On the contact Seri Ampang press Launch Plan and choose TEST UAT CRM Keep in touch, Plan Date 15 Jan 2027", "Contacts > Launch Plan", "One to-do about this contact, due 15 Apr 2027.", "cross-module"),
  ("Apply the first plan to TEST UAT CRM stools for Kopi Kita with Plan Date today; follow the reminder of the welcome call, which is due tomorrow", "Leads; run history of Activity Due Reminder", "Four activities again; the step 2 days before today stands in Overdue. The reminder for tomorrow comes tomorrow in working hours (its own text says 09:00), not tonight.", "automation"),
 ],
 ["Apply Activity Plan (button)", "Activity Plans", "Activity Plan Steps", "Activity Plan Launches", "Expand Activity Plan Launch (automation)", "Create Activity from Typed Launch Step (automation)", "A plan needs what it is for (rule)", "About: Lead, Order, Invoice, Contact, Purchase Order, Task, Employee, chosen on a launch (rules)", "Launch Plan on Orders and Contacts (buttons)"],
 "addons/mail/wizard/mail_activity_schedule.py action_schedule_plan; mail/models/mail_activity_plan_template.py:121-129 (relativedelta: 31 Jan + 1 month = 28 Feb); TEST-RUN-2026-12.md P4-1")

flow("CRM-12", "Bring in the enquiries of a trade fair from a file", "Sales manager",
 "A list collected at a fair is imported, comes out complete and clean, is given a campaign in one go, and the useless ones are closed or removed together.", "main",
 ["CRM-01 done (source, campaign)", "CRM-05 done (contact Aisyah)", "An Excel file with four rows of my own (names begin with TEST UAT CRM fair), made for this flow"],
 [
  ("Import the file: 12 desks (phone 0355550103, RM 4,500, closing 2027-02-15, source TEST UAT CRM Fair visitor), meeting pod (phone 60355550102, Aisyah's email, RM 9,800), lamps (RM 750), and a fourth row with 'abc' as Expected Revenue", "Leads > ... > Import > Import Excel",
   "Three good rows become three opportunities. The bad value is reported with its row; it is not taken in as if nothing were wrong.", "normal"),
  ("Read the three new opportunities", "Leads > All Opportunities", "Each is active and open, stage New, Probability 0, Salesperson and Owner whoever imported; amount, closing date, month and source are those of the file.", "automation"),
  ("Read the phone numbers", "the opportunities", "+60355550103 and +60355550102: the leading 0 and the double country code are put right.", "automation"),
  ("Open the meeting pod", "the opportunity", "Contact With This Email shows TEST UAT CRM Aisyah Rahman.", "automation"),
  ("Tick the three and set Campaign TEST UAT CRM Year-end fair in one go", "Leads > All Opportunities > Batch Edit", "All three have the campaign; no other opportunity is changed.", "normal"),
  ("Tick two of them and close them as lost together with one reason", "Leads > All Opportunities", "Both are lost with this reason (Odoo: Mark Lost on a selection).", "normal"),
  ("Tick the ones that were brought in by mistake and delete them together", "Leads > All Opportunities > Delete", "It asks first; only the ticked ones go to the Recycle Bin.", "normal"),
 ],
 ["Importing opportunities", "CRM - An opportunity made without the form gets what the form fills in (automation)", "CRM - A phone number brought in from a file is put right (automation)", "CRM - An opportunity knows the contact with its email (automation)", "Batch edit and batch delete on Leads"],
 "addons/crm/models/crm_lead.py:110-130 (defaults), :2167 (import template); crm/wizard/crm_lead_lost_views.xml:22-33 (Mark Lost on a selection); the two workflows' own descriptions")

flow("CRM-13", "Forecast the coming months", "Sales manager",
 "The manager sees what is likely to come in per month, moves a deal to another month, and the date and the board stay in step.", "reporting",
 ["Customer of CRM-03", "The five opportunities are made in step 1"],
 [
  ("Make five opportunities TEST UAT CRM forecast ...: December (closing 2026-12-30, RM 2,000, Proposition 70 %), January (2027-01-15, RM 4,000, Qualified 40 %), February (2027-02-10, RM 8,000, 10 %), no date (RM 1,000), last month (2026-11-20, RM 500)", "Leads > New Opportunity", "All five are saved.", "normal"),
  ("Open Forecast", "Leads > Forecast", "The columns run from this month on in time order (December 2026, January 2027, February 2027 ...), and each card stands under the month it closes in.", "normal"),
  ("Read what each month is worth", "Leads > Forecast", "Each card and each month show the weighted amount, expected revenue x probability: 1,400.00, 1,600.00 and 800.00 for these three (Odoo: Prorated Revenue).", "normal"),
  ("Look for the one without a date and the one of last month", "Leads > Forecast", "The one without a date is shown in a column of its own, so that it is not forgotten; the one of last month is not in the forecast.", "normal"),
  ("Drag the January card to March", "Leads > Forecast", "Within a minute Expected Closing is 31 Mar 2027.", "automation"),
  ("Change the closing date of the February one to 2027-03-05 on its form", "the opportunity", "Within a minute it stands under March.", "automation"),
  ("Clear the closing date of the December one", "the opportunity", "Within a minute it is no longer under December.", "automation"),
  ("Press + under April and make TEST UAT CRM forecast April, RM 600", "Leads > Forecast", "Within a minute Expected Closing is 30 Apr 2027.", "automation"),
  ("Win the January one and lose the February one", "the opportunities", "The won one stays in its month, the lost one leaves the forecast.", "automation"),
  ("Press the red button Quotation on a card of mine", "Leads > Forecast, the card", "The old button was retired on 14 Dec 2026 and should not be there. If it is there, the quotation it makes must belong to the opportunity.", "cross-module"),
 ],
 ["View Forecast", "Quotation (the old button, still on the Forecast cards)", "CRM - The month of an opportunity follows its closing date (automation)", "CRM - An opportunity moved to another month closes in that month (automation)"],
 "addons/crm/models/crm_lead.py:568-571 (Prorated Revenue); crm_lead_views.xml:607-640 (forecast board, sum of prorated revenue), :1251-1271; static/src/views/forecast_search_model.js:41-47 (no date is included), :60-80 (from the start of this month); worksheets/25-crm.md §4 (no column sums on a HAP board), §8 no. 9 (old Quotation button in no view)")

flow("CRM-14", "Month-end review of the pipeline and the team", "Sales manager",
 "The manager reads the dashboards, trusts them because they agree with the records, and compares the team with its target.", "reporting",
 ["CRM-03 to CRM-13 done, so that open, won, lost and done records of this run are there", "Records and pages are read in the same minutes, because colleagues work too"],
 [
  ("Compare the five number tiles and the board with the records", "Dashboards > CRM Pipeline Dashboard > Pipeline", "Open Opportunities = my open ones; New, Proposition and Won = mine in that stage; New Opportunities = mine in New and Qualified; the board shows the same cards per stage.", "normal"),
  ("Compare the two charts with the records", "CRM Pipeline Dashboard > Reporting", "Opportunities by Stage and Expected Revenue by Stage equal the count and the sum of all open and won opportunities per stage; lost ones are left out.", "normal"),
  ("Press every button of the page: My Activities, My Quotations, Customers, New Opportunity, Forecast, Opportunities (save nothing)", "CRM Pipeline Dashboard", "Each opens what it says; New Opportunity opens the empty form with me as salesperson.", "normal"),
  ("Compare Pipeline by stage and Pipeline by salesperson with the records", "Dashboards > Pipeline Analysis", "Count and expected revenue per stage and per salesperson equal the open and won opportunities, in the month they were made; both tables have the same totals.", "normal"),
  ("Compare Lost by reason with the records", "Pipeline Analysis", "Every lost opportunity is counted once under its reason, those without a reason in a line of their own.", "normal"),
  ("Compare Activities done with the records", "Pipeline Analysis", "Done activities about opportunities, by type and by the month they were done, equal the records.", "normal"),
  ("Set Created to this month", "Pipeline Analysis", "Only December 2026 remains, and the totals follow. Then clear it again.", "normal"),
  ("Find out which campaign, source, medium and team brought in the opportunities", "Pipeline Analysis; Leads > All Opportunities", "The pipeline can be read by campaign, source, medium and team, as in Odoo's Pipeline Analysis.", "normal"),
  ("Compare the team with its target for this month", "Sales Teams > TEST UAT CRM Klang Valley team; the sales dashboards", "What the team invoiced this month can be read next to its target of RM 20,000.00 (Odoo: Invoiced This Month); otherwise the target is a number nobody uses.", "cross-module"),
  ("Filter the list on the team and on an amount, and search a name", "Leads > All Opportunities", "Sales Team Klang Valley, Expected Revenue 5,000 to 7,000 and the word 'office' each give the right records, together only TEST UAT CRM office chairs for Seri Ampang.", "normal"),
 ],
 ["CRM Pipeline Dashboard (page)", "Pipeline Analysis (page)", "Views All Opportunities, My Pipeline, Forecast", "Sales Teams (Invoicing Target)"],
 "the pages' own chart settings read live 24 Dec 17:10; addons/crm/report/crm_opportunity_report_views.xml:17-34; crm_lead_views.xml:1021-1033 (group by team, campaign, medium, source); sale/models/crm_team.py:11-45 (Invoiced This Month against the target; the 19.0 team card itself shows only the target)")

NC = [
 {"item": "Won, the stage button (6ab3475bbd43f55762240a11)", "why": "It is shown in no view since 24 Dec 00:35; the button Won and the Stage field do the same and are tested (CRM-03, CRM-08)."},
 {"item": "Handing an activity or an opportunity to a colleague; Notify Activity Reassignment", "why": "It would send a notice to a colleague. The run history shows that it runs (24 Dec 10:19)."},
 {"item": "The end of Lead Rotting Alert (the notice)", "why": "It waits a whole day in the stage. CRM-08 proves that it starts; the notice was seen on 22 Dec (TEST-RUN-2026-12.md F16)."},
 {"item": "Video Meeting (Generate Meeting Links) on a meeting", "why": "It calls an outside meeting service; nothing may leave the app."},
 {"item": "Emails that become opportunities (Email Alias, Accept Emails From), emails, SMS or WhatsApp to the customer", "why": "Would send or need messages from outside. The app only stores the alias."},
 {"item": "What a salesperson and a sales manager may see and change", "why": "Needs Select Role, which is not allowed here; role rights belong to master."},
 {"item": "Recruitment - The next interview, An interview is deleted; the views About Employees, About Applicants, For Employees", "why": "They belong to hr (applicants and employees)."},
 {"item": "Calculated Probability (6ab96dc994093ab76b26ee88) and Odoo's automatic probability", "why": "No step calls this workflow any more. Fixed percentages per button are a recorded choice (25-crm.md §4 no. 2)."},
 {"item": "Leads that are converted to opportunities, automatic assignment of leads, lead mining and enrichment, website forms, recurring revenue", "why": "Switched off in the reference Odoo or bound to outside services; recorded as not built (25-crm.md §1.1, §4; 14-crm-conformance.md §0)."},
 {"item": "The notices 'No stage named New / Qualified / Proposition' and 'No stage for won opportunities'", "why": "Would need the shared stages to be renamed."},
 {"item": "Launch statuses Completed with Errors and Failed", "why": "They cannot be caused from the screen."},
 {"item": "Schedule Activity and Launch Plan on Invoices, Purchase Orders, Tasks and Employees", "why": "The same two workflows are tested on Leads, Orders and Contacts; the documents belong to other modules."},
 {"item": "Exporting lists, sharing an opportunity by link or public form", "why": "Would take others' data out of the app or publish it."},
]
LW = [
 {"flow": "CRM-09.2", "what": "A call or a to-do loses its due date: 'Activities - A meeting is due when it starts' (6b2c3db7e4b29d3f7dd7cd30, Casimir) only asks whether Meeting Start is filled, and the form stores a hidden Meeting Start (now, next quarter) for every type.", "seen": "Run 6b2cbef0ffa867db9104e77b, 24 Dec 14:42:56: the Call 'UAT call from the phone' went from due 14:42 to 14:45, six seconds after it was made."},
 {"flow": "CRM-09.1, 9.7", "what": "Activity Types: Default Summary, Schedule, Default User, Default Note, Chaining Type and Next Activity seem to do nothing.", "seen": "On an empty new activity (24 Dec 17:12) choosing Call left the summary empty and the due date now; the type says 'Call the customer' and 2 days. Mark Done (6ab0d5be886e6e7c8b368e14) only writes Status and Done Date."},
 {"flow": "CRM-11.3", "what": "Plan launch (6ab3688b94093ab76be38d5c): 'Find Source Plan Step' looks a step up by its summary and plan, so two steps with one summary get the dates of the first; months are added with setUTCMonth, so 31 Jan + 1 month becomes 3 Mar.", "seen": "read in the workflow"},
 {"flow": "CRM-09.9, 11.8", "what": "Activity Due Reminder (6ab10ee694093ab76bcccf21) starts 15 minutes before the due time; its text says 09:00 on the due date. Activities made by a plan are due at 00:00, so their reminder would come at 23:45 the evening before.", "seen": "Runs on 23 and 24 Dec at 09:45 for activities due 10:00."},
 {"flow": "CRM-13", "what": "Forecast (view 6ab61cc1805aef7032863dcc): the retired button Quotation (6ab0cbf4bd43f55762c78575) stands on every card (actioncolumn); columns run January to December without a year, so this month comes last; no weighted amount; opportunities without a date are missing.", "seen": "screenshot shots/crm/look-forecast.jpg"},
 {"flow": "CRM-03.8, 8.5", "what": "Sum of Orders adds up Total (MYR), tax included; Odoo 19 takes the untaxed total, the same basis as Expected Revenue.", "seen": "roll-up 6b2baab64c38d63d3e819147"},
 {"flow": "CRM-06", "what": "Similar Leads finds only the same Contact, only while the form is new, and only on the new record; no email, phone or company match; there is no way to merge.", "seen": "query 6ab37d66805aef7032e33709; the reverse field Parent is hidden"},
 {"flow": "CRM-07.7, 8.1, 8.6", "what": "Probability stays 0 after Restore, 100 after leaving Won, and does not follow a dragged card. Recorded difference (25-crm.md 4 no. 2), but the forecast would build on it.", "seen": "read in the workflows"},
 {"flow": "CRM-10.5", "what": "Reschedule on a meeting may open an empty window: the button asks only for Due Date, which a rule hides for meetings.", "seen": "button 6ab0d5b6bd43f55762c786e3, rule 6ab2113be54d2a34fa4e9977"},
 {"flow": "CRM-01.7, 1.12, 2.10, 5.2, 7.4, 14.9", "what": "Campaign Identifier is never filled; stages, sources and activity plans can be neither deleted nor archived; a prospect's address has no field; lost opportunities stand unmarked among the open ones in All Opportunities; the team's Invoicing Target is used nowhere.", "seen": "field settings, feature switches, pages"},
 {"flow": "CRM-01 to CRM-04", "what": "Side effect to know: while this account belongs to TEST UAT CRM Klang Valley team, new orders and opportunities of the other agents (same account) take that team. CRM-04 step 7 ends it.", "seen": "workflows 6b2abd6cffa867db918b6045 and 6b2abd2bffa867db918b0fab"},
]
json.dump({"module": "crm", "flows": F, "not_covered": NC, "looked_wrong": LW}, open(f"{R}/flows/crm.json", "w"), ensure_ascii=False, indent=1)
print(len(F), "flows,", sum(len(f["steps"]) for f in F), "steps"); [print(f["id"], f["name"], len(f["steps"]), f["kind"]) for f in F]
T = {}
for f in F:
    for s in f["steps"]: T[s["type"]] = T.get(s["type"], 0) + 1
print(T)
