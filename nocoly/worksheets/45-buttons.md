# Custom buttons: colour, icon, order, menus, roles

Travis, 25 Dec 2026: *"check all the custom action button that worksheet have … is it really needed? have RBAC control of it? Can make those simple or
easy to use?"*, then *"Some of the colour is warning caution can use a suitable colour. Try not to blank the colour. If some of it have icon, make all
have icon. you decide it"*, and after seeing the plan: *"all custom action button using this planned"*. Live since 26 Dec 2026, 00:05.

| What | Where |
|---|---|
| The page with pictures, the colour key and a searchable list of all buttons | `nocoly/artifacts/ems-buttons/index.html` (opens with a double click); data: `buttons.json` |
| The tool: rules, check, set | `nocoly/build/buttons.py` (`check` · `look` · `order` · `roles`) |
| Every button before the change | branch `ems-settings-backup-2026-12-25`, `buttons-2026-12-25.json` |

## 1 · The rules

**Colour says what a press does.** White text on all of them is readable (contrast 4.5 or more).

| Colour | Meaning | Examples | Buttons |
|---|---|---|---|
| Blue `#1668DC` | the next step, or a new document | Confirm, Send, Create Invoice, Unarchive | 89 |
| Green `#15803D` | finish or approve | Validate, Approve, Pay, Produce | 29 |
| Grey `#546E7A` | look up, print, small help | Print Labels, Moves, Duplicate | 88 |
| Purple `#875A7B` | plan an activity | Schedule Activity, Launch Plan, Meeting | 18 |
| Orange `#C2570C` | careful: takes something back | Reset to Draft, Archive, Credit Note | 77 |
| Red `#D92D20` | stop: ends or removes | Cancel, Refuse, Scrap, Delete Line | 34 |

**Icon:** the same action has the same icon in every worksheet. Only icons that exist for the browser and for the phone app are used.

**Order:** the next step first, then finish, helpers, activities, careful, stop. On *Leads*, *Lost* stays beside *Won*. The bar above ticked rows in a
list has the same order.

**Menus:** two or more small actions that belong together share one. A menu shows only what fits the record and the role, and disappears when nothing does.
Fourteen worksheets have menus:

| Worksheet | Most buttons on one record before → now | Menus |
|---|---|---|
| Transfers | 12 → 5 | Goods, This Return, Show, Undo or Stop |
| Batch Transfers | 11 → 6 | Goods, Undo or Stop |
| Invoices | 11 → 7 | MyInvois, Match, More Actions, Activities, Undo or Stop |
| Orders | 9 → 6 | Discount & Shipping, Other Ways to Send, Activities, Undo or Stop |
| Purchase Orders | 8 → 6 | Vendor, More Actions, Activities, Undo or Stop |
| Manufacturing Orders | 8 → 6 | Plan & Change |
| Reordering Rules | 7 → 4 | Rule |
| Leads | 7 → 5 | Activities, Pipeline Stage (both were there on two of five views) |
| Contacts | 6 → 4 | Activities |
| Stock · Bank Transactions · Employees · Applicants · Tasks | at most 5 | Set Quantity · Book the Rest · Activities · Activities and Other Jobs · Activities |

**Two buttons with one name** may stand on one worksheet when each has its own records (26 Dec): *Transfers* › Put In Pack asks for the package type where the
operation type says so, and starts at once everywhere else. `buttons.py` puts them side by side; both are closed for the same roles.

**Only above ticked rows, no longer on a single record:** *Invoices* › Register Payments, *POS Orders* › Create Invoices, *Purchase Orders* and *Batch
Transfers* › Merge, *Contacts* › Merge Contacts.

## 2 · What was found

- 342 buttons in 83 of 210 worksheets. 223 had no colour, 315 no icon, and 12 icons did not show (names such as `icon-check`, which HAP does not know).
- On up to 30 records of each worksheet, 75 worksheets never showed more than six buttons at once.
- **Seven leftovers that nobody saw.** Travis let them go on 26 Dec, on condition that nothing breaks. **Five are deleted** (26 Dec, 02:07): Leads › Quotation
  `6ab0cbf4bd43f55762c78575` and the second Won `6ab3475bbd43f55762240a11`, Purchase Orders › the old Create Bill `6b1fa9917b41a95eb722a70c` (seven views still named it, taken out first),
  Manufacturing Orders › the old Print Labels `6b2ac95760452c88e555b6c7`, Vehicles › the old Email the Drivers `6b2b5a6cbb0a1fd6d9c352b8`. The workflows of three of them went with them.
- **Two stay, hidden, and say so in their name**, because ten live workflows run through theirs: Reordering Rules › *Order one – do not delete* `6ac5be1d5e337edf2bf1f756` (eight, the
  daily replenishment among them) and Bank Transactions › *Validate one – do not delete* `6b20d6d96833155b66a66d18` (two: the button *Validate* and the reconciliation models).
- *POS Orders* › Send Receipt was meant to ask for an address and did not: it started at once. It asks now, and the address is filled in from the customer.

### Before you delete a button

1. `python3 nocoly/build/buttons.py callers "Worksheet > Button"` reads every workflow of the app and names those that would break. HAP deletes the workflow of a button together with
   the button, at once, and a workflow that runs the deleted one fails from then on; nothing warns you (tried on 26 Dec with two trial buttons).
2. Take the button out of `actions` and `detailbtns` of the views that name it; the same command lists them.
3. Delete it. It lies in the trash of the worksheet: Set Worksheet › Custom Action › trash. *Restore* brings back the button and its workflow with every step, but switched off: publish the
   workflow again. Roles keep the id in their list of closed buttons, which does no harm.

## 3 · Who may press them

31 roles, *CEO* included, set on 25 Dec (`44-role-plan.md`). 317 of the 335 buttons in use are closed for at least one role that can open the record. The other 18 open a list, work
out a report again, finish an activity, or show only to the approver of the request. Roles that may only look at a record can press nothing that changes it, apart
from the approvals of the *CEO* and a few buttons made for that role (*Open Session* for the cashier, *Block* on a work center for manufacturing, *Consolidate Orders*
for accounting). `python3 nocoly/build/buttons.py roles "Transfers"` lists it as it is now.

**The closing of a button for a role is the only guard**: HAP asks for the role when it shows a button, not when its workflow writes.

## 4 · A new button

1. Name it in `LOOK` of `build/buttons.py` with its colour group and icon; on a worksheet named in `ORDER`, give it a place there.
2. `python3 nocoly/build/buttons.py check`, then `look "<Worksheet>"` and `order "<Worksheet>"`. Until then it stands last.
3. Close it for the roles that should not have it: a new button is open to every role that can open the record.
4. A new view of a worksheet starts without the order: `check` names it.

**Going back:** the tool keeps every button and view as it was in `nocoly/build/backups/`; the state before 25 Dec is in the backup branch.

## 5 · How HAP keeps it (tried 25 Dec 2026)

- **`color`** may be any hex value; the text on it is always white, so pale colours cannot be read. `transparent` or empty gives a grey outline.
- **`icon`**: `sys_…_svg` is HAP's own set (426 names, `AppManagement/GetIcon`); a plain name such as `cancel` or `restore2` is a letter of HAP's icon font and
  has a picture for the phone app only for some names (`/file/mdpub/custom_icon/PNG/<name>.png` answers 200). `iconUrl` follows by itself.
- **Order and menus are settings of each view**, not of the button: `advancedSetting.detailgroup` (record page) and `listgroup` (bar above ticked rows), a text with a
  list of `{"type":"btn","id":…}` and `{"type":"group","id":<uuid>,"sort":1,"name":…,"btns":[…],"icon":…,"iconUrl":…,"iconColor":…}`. Save with
  `SaveWorksheetView`, `editAttrs: ["advancedSetting"]`, `editAdKeys: [<the key>]`; everything else on the view stays. Buttons that are not named come last.
- **A button only in lists**: `isAllView: 0`, `advancedSetting.detailviews: "[]"`, `listviews: "[<view ids>]"`.
- **There is no partial save for a button.** Send everything back as it was read, with `addRelationControl` as `addRelationControlId` and the values of relation
  conditions as ids, and compare every key afterwards. 339 buttons were saved like this, none moved.
- `GetWorksheetBtns` with a `rowId` says which buttons are offered on that record (`disabled`).
