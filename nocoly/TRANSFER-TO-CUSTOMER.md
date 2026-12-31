# Moving EMS, or a part of it, to a customer: the checklist

**For everybody who builds in EMS, all modules.** Client apps are copies of EMS with the unneeded sections removed. This
list says what has to be changed in such a copy before the customer works with it. Asked for by Li Wei on 27 Dec 2026.
**Nothing on it has been done yet, and no workflow owner in EMS has been changed.** If you build something that has to be
set again at a customer, add a line here in the same piece of work.

How sure a line is: **documented** = it stands on a help page of Nocoly (page and date are given) · **seen** = read in EMS
or in an app that was really moved · **not tested** = nobody has tried it yet.

## 1. Every workflow: *Workflow Owner* and *Notify Others*

When a workflow fails, HAP tells the people in these two boxes. They stand in the workflow under *Configure › Basics ›
Notifier*. Today they are our own people, so at a customer the notices would go to us and the customer would see nothing.

- *Workflow Owner*: one person, by default the one who made the workflow; always told (documented:
  [Global Workflow Settings](https://help.nocoly.com/workflow/configuration/), 4 Sep 2026).
- *Notify Others*: more people who are told. They also get a notice when somebody pauses or resumes the workflow
  (documented: [All Workflows](https://help.nocoly.com/workflow/all-workflows-management/), 19 Apr 2026). **HAP puts the maker into this box as well** (seen in all 1,373 workflows of
  EMS). Changing the owner alone is not enough: **both boxes have to be changed.**

Who stands there now (EMS, 27 Dec 2026, 20:00; in each workflow the same person stands in both boxes, and nobody else):

| Person | Workflows | Switched on | Started by a record | Buttons | Sub-processes | By time or date | Other |
|---|---|---|---|---|---|---|---|
| Casimir | 795 | 766 | 388 | 149 | 227 | 28 | 3 |
| hong (Travis) | 311 | 292 | 174 | 73 | 50 | 8 | 6 |
| Li Wei | 267 | 265 | 84 | 79 | 95 | 7 | 2 |
| **Together** | **1,373** | **1,323** | **646** | **301** | **372** | **43** | **11** |

To do, in the copy, never in EMS itself:

1. Ask the customer who is told when a workflow fails: one person as owner, and the others who should know. They must be
   people of the customer's organisation who can open the app.
2. Change both boxes in **every** workflow: also in those that are switched off (somebody may switch them on later) and in
   the sub-processes (they fail too).
   - By hand it is one workflow at a time: the help pages describe no way to change several at once. *Handover* in the
     Admin Console moves role memberships and the workflows that name a person in a step; these two boxes are not on its
     list (documented: [Work Handover](https://help.nocoly.com/org/handover-terminate-restore/), 11 Sep 2026).
   - By script: hap-cli reads and saves these settings (`workflow.get_process_config`, `save_process_config`; `agents` is
     *Workflow Owner*, `errorNotifiers` is *Notify Others*). Reading is tested on all workflows. **Saving is not tested:**
     try it on one workflow in the app "test" first, read it back, look at it on the screen, and let that workflow fail
     once to see who gets the notice.
3. Read all of them back:
   `python3 nocoly/build/workflow_owners.py check --app <the customer's app> --only "Full Name|Full Name"`
   lists every workflow where anybody else, or nobody, stands in one of the two boxes. **It must end with "0 to change"**,
   and the number of workflows must be the number in the copy. The script only reads.
4. Do step 3 again after every later import or upgrade of the copy: new workflows bring their maker along.

## 2. What the import does with people

Documented on [Export and Import Applications](https://help.nocoly.com/application/import-export/) (7 Jul 2026):

- A person is matched by user ID; else by mobile number **and** e-mail when the file has both; else by the one it has.
  Departments, positions and organisation roles are matched by ID, then by name.
- Some settings may have to be looked at or set again after the import: the mapping of users, authorisations of other
  systems, API credentials, access to attachments.

**Not tested: what stands in a workflow, a field or a role when a person cannot be matched**, which will be the normal case,
because our people are not in the customer's organisation. The page does not say it. Only for the *upgrade* of an app that
is already there, with the matching switched off, it says that such settings are cleared
([Import and Upgrade Applications](https://help.nocoly.com/application/upgrade/), 29 Jun 2026). When we moved another app
to another organisation on 23 Dec 2026, its records and the members of its roles came along; the two boxes were not looked at
then. It will be tried with a trial move of EMS. Until then: after the import look at every place in this list.

## 3. Other places that can name a person

Read in the live app on 27 Dec 2026: the steps of all 1,373 workflows, 211 worksheets with their views, 800 business rules,
338 buttons, 42 print templates, 27 custom pages, 620 charts, the code of the 8 own screens.

| Place | In EMS now | To do in the copy |
|---|---|---|
| Who gets a notice, a message card, a copy or an e-mail from a workflow | No step names a person. They go to the one who started the run, to a person or an e-mail address on the record, and once to a role (*Purchase Orders: Confirm Order* asks the role *Purchase Administrator*) | Put somebody into that role, or nobody is asked |
| Approvals | EMS has no approval steps. Orders above the limit wait for the role *Purchase Administrator* | As above |
| Defaults of member fields | 25 have a default: 21 "Current user", 4 from a related record. The only one that named a person, Activities › *Auth Owner* (a hidden field that nothing uses), was cleared on 27 Dec 2026 | Look again before the export: a new default may name a person |
| Member fields that give rights | 63 member fields have the setting *Member* and two have *Owner*: the person in them counts as a member or an owner of the record, for roles that may only see joined or own records (documented: [Record Creator, Owner, Member, and Joined User](https://help.nocoly.com/role/creator-owner-joiner/), 1 Jul 2026) | Goes with the records, see *Records* below |
| Views, rules, buttons, print templates, pages, charts | None names a person. Charts show who made them; that is only information | Nothing |
| **Roles** | 34 roles; five of our accounts are *Administrator*, and one of us is a member of most module roles for testing. The members come along in a move (seen on another app, 23 Dec 2026) | Take our people out, put the customer's in; give the customer an administrator of their own |
| **Records** | *Owner*, *Salesperson*, *Responsible*, *Buyer*, *Technician*, *Created By* and so on hold our accounts, because the records are our tests and demos | Decide which records go at all (section 4). In those that go, change these fields |
| Employees and users | *Employees* links a person to an account | The customer's own employees |

## 4. Set again, not about people

| What | Who knows it | State |
|---|---|---|
| **Records.** Test and demo records stay here. Master data that the app needs must go: units, taxes, accounts, journals, the standard routes, the standard places (*Inventory adjustment*, *Scrap*, *Production*, *Vendors*, *Customers*, the transit places), activity types, number formats, payment terms. Some workflows name such a record by its id or its name (Inventory's are under *What is fixed* in `INVENTORY-2026-12-16.md`) | Each module owner for their sheets | Inventory's list, with the order in which a new company is set up: [`inventory-vs-odoo19/new-company.md`](inventory-vs-odoo19/new-company.md) (28 Dec). The records of all modules that a function cannot work without: [`RECORDS-TO-KEEP.md`](RECORDS-TO-KEEP.md), each owner fills in their lines (29 Dec). At most 10,000 records per worksheet and 50,000 per app go into the file; files in attachment fields and print templates go only as links (documented, page of section 2) |
| **Hidden keys of standard records**: *System Route Key* of the routes *Buy* (`buy`), *Manufacture* (`manufacture`), *Dropship* (`dropship`) and *Replenish on Order (MTO)* (`mto`), *System Key* of the activity type *To-Do* (`todo`). The workflows find these records by their key, so the records may be renamed | Li Wei | They go along with the records. When a record is made anew at the customer, write its key by import or API; without it the workflows do not find the record |
| **Company**: name, logo, address, registration and tax numbers, bank accounts, e-mail | Casimir | A record in *Companies* |
| **Warehouses**: name, short name, address, steps, resupply. The places, operation types, routes and rules of a new warehouse are made by the app. **Places made by an import or a script:** make them level by level, and give each level about two seconds to get its *Full Location Path* before the next one; places three or four levels deep that were made within one second got an incomplete path (tried on 28 Dec 2026). Write *Location Name* of the place once more to repair one | Li Wei | Tested in EMS, 27 and 28 Dec 2026 |
| **Keys and connections**: Stripe, MyInvois, everything in the Integration Center, webhooks | Casimir, hong (Travis) | The customer's own accounts and keys. Never send ours along |
| **Couriers** (*Delyva*, *EasyParcel*, *FedEx* twice, *DHL Express*, *UPS*): the connection is installed in the customer's organization, opened for the app and signed in with the customer's own account. *DHL Express* and *UPS* also need *HAP API 3.0* with the AppKey and Sign **of the customer's app**: without it nothing is booked with them, because their labels could not be kept. The steps that call a connection name the one of our organization: choose the same API again in the workflows of the table in [section 3](COURIERS-2026-12-31.md#3-how-it-is-built), then publish. *DHL Express* and *UPS* stand on the test address: type the real one when the real account is entered. The *Account Number* stands on each delivery method. The first run of *Inventory Courier - Every three hours: where are the parcels?* | Li Wei | [`COURIERS-2026-12-31.md`](COURIERS-2026-12-31.md#2-set-it-up-once-in-each-organization). Not tried in another organization yet |
| **Worksheets above the official 200 fields** ([limit](https://help.nocoly.com/faq/numbers/), 21 May 2026; the form editor counts sections, tabs and remarks too): *Invoices* (253) and *Orders* (205), counted on 31 Dec 2026. The editor takes no new field there, the API does | Casimir | A copy of a worksheet inside an app keeps all its fields (tried with 205 on 31 Dec). A move of the app is not tried: count the fields of these two in the copy first, and compare |
| **Public forms and shared links** | Each module owner | After a move they get new links (seen on another app, 23 Dec 2026) |
| **Own screens**: six of the eight hold IDs of worksheets in their code (*Terminal Cashier Screen*, *Daily Sales Report*, *Report*, *Product Availability*, *Scan Screen*, *Missing Parts*), the scan screen also IDs of views; the plug-in *Operation Deck* holds IDs of worksheets | hong (Travis) for till, reports, *Missing Parts* and *Operation Deck*; Li Wei for the other two | Worksheets, views, roles, pages and workflows get **new** IDs in a move; fields, steps and records keep theirs (seen on another app, 23 Dec 2026). So these screens must be adjusted |
| **Own screens of 29 and 30 December 2026**: *Stock Report › Report*, *Traceability Report* (Lots & Serial Numbers, Transfers), *Replenishment Information* (Reordering Rules). They hold IDs of the app, of worksheets, views, options and buttons in the constants at their top (`SR` in the stock report, there also the currency sign `RM`) | Li Wei | To be adjusted like the others |
| **The address of a page in a workflow**: *Inventory Report - Open the routes of a product* and *Inventory Report - Open the forecast of a reordering rule* hold the full address in the step that opens it | Li Wei | Put in the new address and publish |
| **The three records of *Stock Report*** (*Stock*, *Forecast*, *Product Routes*) | Li Wei | They must go along: each view finds its screen by this name |
| **View plug-ins** (*Operation Deck*, *Point of Sale*) | hong (Travis) | Plug-in views were missing after a move (seen on another app, 23 Dec 2026): install the plug-in at the customer first |
| **Workflows with unpublished changes** | Each module owner | They arrive as drafts and may be switched off (seen on another app, 23 Dec 2026). Publish or discard drafts before the export, compare the number of switched-on workflows after it |
| **Time of the stock figures** on *Inventory at Date* and *Forecast* | hong (Travis) | The two small tables read the operation type with the Sequence Prefix `WH/IN/` (the receipts of the first warehouse, short name WH). If the customer has no warehouse with that short name, set the prefix of one of their receipts in the filter of both charts; otherwise the tables stay empty |
| **E-mails that are switched off on purpose** | The customer | *Email Confirmation* in the company's Inventory settings (`INVENTORY-2026-12-16.md`) |
| **Fixed Malaysian time and RM** | All | See `INVENTORY-2026-12-16.md` › *Written down for the next parts*, and [`inventory-vs-odoo19/new-company.md`](inventory-vs-odoo19/new-company.md#what-is-still-fixed) for what else is fixed in Inventory. Nothing to do for a customer in Malaysia |

## 5. Before the customer gets the app

1. `workflow_owners.py check` ends with "0 to change".
2. The places of section 3 are looked at one by one, on the screen, in the copy.
3. One job per module is done from the beginning to the end with the customer's own account, and the run history is read for
   failed and stopped runs.
4. One workflow is made to fail on purpose: the customer's person gets the notice, and none of ours does.
