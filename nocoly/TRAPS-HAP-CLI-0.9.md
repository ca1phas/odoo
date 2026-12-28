# HAP and hap-cli traps found since 0.8.31

**Status: draft, 24 Nov 2026.** `BUILDING.md` lists the traps verified in September on hap-cli 0.8.31. These were
found in November on 0.9.x while building the Odoo Replica (AI) app, on the same Nocoly SaaS organisation. Each "P"
number has steps, expected and actual results in that programme's `PLATFORM-ISSUES.md` (public copy on branch
`claude/odoo-native-replica`, folder `nocoly/native-replica/`; P1–P47, in English since 25 Nov). Most of them are
silent: the build, the publish and the run all report success.

## Workflows

| Trap | What to do |
|---|---|
| **P41.** A *get single record* step whose filter has OR groups returns a record that fits none of them when the groups are not stored one by one: in the old `conditions` slot, which is where the CLI writes them, and also together in one element of `filters`. Measured again in a test app on 27 Dec: it happens when the groups have two or more conditions each; groups of one condition each are right in every form. The run says done | Store each OR group as an element of its own: `filters = [{"spliceType": 2, "conditions": [group]}, …]` with `conditions = []`, as the editor's "use and/or filters" switch does. One-group filters work in either slot. On 27 Dec all 6,491 steps of EMS were read: no live workflow has the wrong form with such groups. **28 Dec:** the same in a list step (action 400) and in an update by condition (412): one element of `filters` for each side of an "or" |
| **"Equals" on a multi-record relation** compares the whole set: a record linked to two teams does not "equal" either | Use **is any of** (`33`) for "includes this record"; `9` / `10` are whole-set equals / not equals |
| **P42.** Date-difference units: the product numbers Year 1, Month 2, Day 3, Hour 4, Minute 5, Second 6; the CLI's `out_unit` names map differently, so "hour" is saved as Month and gives 0 | Set `outUnit` raw. A difference in hours is whole hours: for a duration use minutes / 60 |
| **P33.** A query whose dynamic filter value is empty fails the whole run (the run log says the filter value is empty). Seen with a dropdown, a relation and a Record ID. **A text field does not fail (tested 26 Dec, see that row below).** Tested again in a test app on 27 Dec: *Get Single Data* with Record ID = the Record ID of a *Retrieve Related Record* step fails when the relation is empty, in the old and in the new slot and whatever the step shall do when nothing is found | Put the query behind a branch or a trigger condition that checks the value first. Or put a short code step before it that hands on the Record ID, or the word `none` when there is none: the query then finds nothing and goes on as set |
| **P25.** A function calculation made by the CLI has 0 decimals, so numeric results are rounded | Set the decimals on the step, or read the result as text (`string_fx_id`) |
| **P29.** A formula error gives an empty result and the run still shows success | Test each formula on a record and read the result in `approval history-detail` |
| **P21.** A date calculation's result is referenced as `string_fx_id`; the server uses `date_fx_id`, so later conditions break | Reference `date_fx_id` |
| **P22.** "Is (not) empty" on a relation cannot be written by the CLI | Patch the condition raw: `conditionId` 31 (not empty) / 32 (empty), `filedTypeId` 29 |
| **P27.** Clearing a field (`op: clear`) is dropped or refused | Write the stored form with `isClear` |
| **P23.** `batch-add` drops the names of branch paths that have a condition | Rename the paths after the batch |
| A whole-step `node save` clears every setting it does not name | Send all of the step's own keys back (for a query: actionId, appId, conditions, filters, sorts, executeType, …) |
| A function step's result is read as `string_fx_id`, even into a number field; `number_fx_id` is refused at publish | Use `string_fx_id` |
| **Business rules apply inside a button's fill-in dialog.** A "show only when archived" rule emptied a Lost dialog on active records | Keep dialog fields free of visibility rules |
| `approval history-detail <run id>` shows each step's result in `sourceId` | Use it to test flows without a UI |
| **16 Dec:** a condition `op: in` with a list on an option field (`node batch-add`) stores one key that is the whole list as text, so it matches nothing | One condition per option key, or the stored *is any of* form |
| **16 Dec:** a *get related records* step on an empty relation, or a find step whose condition value is empty, stops the run | Check the value first (branch), or set `ignoreEmpty` on the find. **27 Dec:** *Get related record* (one record) with `executeType` 2, *continue*, goes on when the relation is empty, also several of them in a row |
| **P123, 27 Dec:** a code step reads each column of a *get multiple records* list on its own. Without a sort rule the list stands last modified first, so when a record of it is changed between two readings, the columns come in different orders and values land on the wrong record. In a test app 9 of 40 runs were wrong while records changed, none of 40 with a sort; the run says done | Give the list step a sort rule: creation time, then Record ID |
| **27 and 28 Dec:** what a code step gets: a relation to one record as the **title** of that record, a relation to several as the **number** of records (`1.0`), a tick as `1.0` or `0.0`, a date-time as `2026/12/28 04:05:56` or `2026-12-28 04:21:28`, an empty set as an empty text or `[]`, the time of the last change only to the minute | Read the record first (*Get related record*) and hand over its Record ID |
| **27 Dec:** the test call of a code step loses one of its inputs now and then (2 of 60 calls with four inputs); real runs lost none in 300 | Call it five times or more and take the majority |
| **16 Dec:** the inner flow of a sub-process, built with `batch-add`, starts at `trigger` (not `sub_trigger`); outer values arrive as process parameters | Publish the inner flow before the parent |
| **16 Dec:** a create step that names a deleted field drops it without a warning | After deleting fields, search every flow for them first |
| **26 Dec:** the CLI lets a sub-process step call a workflow started by an event or a button. The help page does not allow it, and a waiting caller hangs for ever when the called workflow's start condition is not met (tested) | Put the shared steps in a real sub-process and let both workflows call it; until then check the same condition in the caller first |
| **26 Dec:** in a waited sub-process where no branch path matches, the inner run ends and the caller fails (status 4). Tested with run mode *Parallel* | Give the branch an empty last path, or use the mode *Execute one by one, continue to the next one when interrupted*: with either one the caller went on |
| **26 Dec:** `batch-add` drops a branch that has only one path, with its condition, and reports success; the steps inside then always run | Give at least two paths and read the branch back |
| **29 Dec:** `batch-add` saves a branch path whose condition is given without its group (`and` / `or`) with an EMPTY condition and reports success; the path then always runs | Give every path a group, also around a single condition, and read the condition back before publishing |
| **29 Dec:** a sub-process step that `batch-add` makes together with its sub-process hands over no parameters until they are saved on the step; inside they arrive empty and no check says so | Print `fields` of every new sub-process step; save the sub-process with its parameters first, then the step |
| **26 Dec:** paths of one branch that run at the same moment and each append a file to the same attachment field write over each other: of seven printed files two were lost, and the run said done | Put the print steps one after the other |
| **26 Dec:** a find step on a **text** field with an empty compared value does not stop. *Equals* finds nothing; *contains* and *starts with* return an unrelated record, *is not* returns any record, and the run says done. Tested in the trial app with fixed cases, twice each | Give the compared value a fallback in a code step (`value \|\| 'none'`), above all before an update or a delete |
| **26 Dec:** a *Has data / No data* branch after a *Get Multiple Data* step always takes *No data*, also when records were found. The help page allows this branch only after *Get Single Data* | Count the records with a rollup step and branch on the count being greater than 0 (tested with 0 and with 3 records) |
| **26 Dec:** *Batch update* by condition (action 412) changes at most 1,000 records and the run still says done: of 1,155 matching records 1,000 were changed. Batch delete (413) is the same: of 1,100 records 1,000 were deleted | More than 1,000: pass the records to a sub-process |
| **26 Dec:** *find and update* (action 421) changes **one** record, although many meet its condition, and the run says done: a daily run marked one expired lot a day | *Batch update* by condition (412) for all that match |
| **26 Dec:** the CLI accepts a card (Interface Push) inside a sub-process, or behind a sub-process or delay step, and it did show in tests, but the help page does not allow it | Let the sub-process add a record to a small worksheet (title, message, person), and let a workflow that starts on its new records show the card (tested) |
| **26 Dec:** a card is sent to a person, not to a tab: with several tabs of the app open it came up in one of them, not always the one where the button was pressed (6 presses) | Keep the message on the record or in the inbox too |
| **26 Dec:** trigger numbers of a worksheet event made by script: 1 new, 2 new or changed, 3 deleted, 4 changed | Read the start step back after creating it |
| **28 Dec (tested):** a workflow that starts by a **date field** starts at most once for each record and calendar minute. A second date written after that run, in the same minute, starts nothing, and no message says so. "At the time itself" never starts for a date that lies back | When the field is used as a bell ("do it a moment later"), note the minute of the last run and set the next date into a later minute, as *Inventory - Automatic reordering rules that were asked order a moment later* does. The other workflows that start by a date were checked on 29 Dec: none is affected |
| **28 Dec (tested):** an update step that writes a trigger field with the **same value** starts the workflow of that field | Write only what differs, or use it on purpose to ask for a new look |
| **28 Dec (tested):** a workflow started by a record event is not started a second time inside the chain of events it already stands in (A changes B, the workflow of B changes A: nothing starts) | Work through a chain in a *Loop* step that keeps a queue in its parameters, not with events that start each other |
| **28 Dec (tested):** *Ignore Empty Values* on a condition: when the value is empty the condition is left out and every other match comes | Keep it off for a search by Record ID; hand over the word `none` from a code step, then nothing is found and the run goes on |
| **28 Dec:** an option written by an update by condition (412) as a list (`["<key>"]`) is stored empty; so is an option of a create step that gets its key as text (`$step-output$`). The run says done | 412 wants the plain key; a create step wants a reference to the output of the step. Read one record back |
| **28 Dec (tested):** a step that changes one record fails on a **locked** record and the run ends there; an update by condition (412) leaves it out without a word | Look at the lock first, for a line through a look-up of its document's lock |
| **28 Dec (tested):** a *Loop* step has its own setting for the triggering user. When it is off, *Initiator* inside the loop is *Workflow*, and a notice to the person who pressed reaches nobody | Set it on the loop step (`fromTrigger`) when the person matters |
| **28 Dec:** a copy of a workflow (`copy_process`) with a *Loop* step uses the **same** inner flow as the original | Give the copy its own inner flow before you change anything |
| **29 Dec (tested):** a sub-process step keeps only the parameters that the **draft** of the sub-process knows; the others are dropped when the step is saved, without a message. A published sub-process ignores a parameter it does not know | A new parameter: save the draft of the sub-process first, then the callers. Publish the callers first, and the sub-process when no older run of a caller is at work |
| **29 Dec:** *Get Single Data* without a sort that looks for "the" record of a kind (the place of the type *Customer*, the company) takes any of them as soon as there is a second one, also a test record | Give every such step a sort (*Created*, first to last), also when only one record exists today |

## Fields and records

| Trap | What to do |
|---|---|
| **P10.** `field.add` can time out after the field was created | Re-read the worksheet before retrying |
| **P39.** An option added by `field.update` without a key is saved with an empty key | Give every new option a key (a UUID) |
| **P35.** An option text that is not in the list is stored by `record update` as a dangling key | Add options in the form or by `field.update` first |
| **P40.** The CLI's range check on a relation ignores an "is empty" group of the selection limit and refuses values the form offers | Write with `--ignore-rules`, as a workflow does |
| **P34.** `record create` is refused by a hide rule over a hidden field that has a default value | `--ignore-rules` for test data |
| `record create --no-workflow` is refused when the worksheet has a create-triggered workflow | Expect the workflow to run, or use a test record |
| List reads can lag single-record reads, and can miss hidden fields (P20) | Read one record with `record get` before deciding a write failed (`CLAUDE.md`, *Reading records*) |
| **16 Dec:** `GetFilterRows` without a `viewId` applies the worksheet's **first view's** filters (Stock Move Lines' first view shows Done lines only, so open lines seemed missing) | Pass the `viewId` of a view without filters (a hidden one if needed) |
| **16 Dec:** lists return hidden checkboxes as `0` and leave out some fields (an operation type's Barcode) | Read the rows that matter one by one (`GetRowDetail` / `record get`) |
| **16 Dec:** a lot name typed on a detailed line becomes a Lot/Serial Number record soon after the save | Match lots by id or by name |
| **26 Dec:** a query (default value or hidden look-up) with a condition on the **current record's id** is never sent on a new record, so a check "does this exist already" finds nothing in the form | Compare the record's own number instead, and let empty values drop their condition. That setting counts for the whole query, not for one condition |
| **26 Dec:** a field whose default comes from a related record is filled again when another record is chosen, and is **emptied** when the relation is emptied | Make the relation required, or say so with a form rule |
| **26 Dec:** the browser preview of a Word print template takes the column widths from the table's grid (`w:tblGrid`), Word takes them from the cells (`w:tcW`) | Write the same widths in both |
| **28 Dec:** a title that a workflow fills is still empty when the record was made a moment ago (a place below a place that is new too) | Read the parent again a moment later, or build the text from the names |
| **28 Dec:** a roll-up that gives a date ignores its display format in the form | Show it through a function field (type 53) |
| **28 Dec:** in a new-record window the rows of a relation list are saved at once, before the parent; the link is written when the parent is saved | A workflow of the row must not read its parent at creation: start it when the relation is filled |
| **29 Dec (tested; [help page](https://help.nocoly.com/worksheet/event/)):** on a **saved** record the form knows of a related record only its title, the fields it shows and the fields that a look-up of this form uses. A control event that sets a field from any other field of it **empties** that field; in a new-record window the same event works | Add a hidden, only displayed look-up of that field to the form, and test every event on a saved record too |
| **29 Dec:** a purchase order line made by script without *Display Type* = Product makes no receipt at *Confirm Order* | Write it for test data; the form does it by itself |

## Roles, buttons and views

| Trap | What to do |
|---|---|
| **P31.** `role set-permissions --permission-way` turns every app-wide switch off | Read `globalPermissions` back after any level change |
| **P36.** `role set-permissions -P` reports success and saves no per-sheet rule | Create roles with the V3 call `POST /v3/app/roles` including `globalPermissions` |
| **P37.** `role create-fine` creates the role with every app-wide switch off | As above |
| **P43.** The role editor shows roles created through V3 as view / edit / delete **All**, though their stored rights are narrower; saving there would likely widen them | Do not save such roles in the editor. Change them with V3 `PATCH /v3/app/roles/{id}` and the role's complete body from `GET` (PUT gives 405; a partial PATCH is refused), then compare every key |
| A role created without its custom pages in `pagePermissions` cannot see them | List the pages when creating the role |
| Role Debug (*Select Role*) changes the account's API and CLI rights and the phone too, not only the screen; it is kept on the server until it is switched off (seen again on 27 Dec) | Switch it off before running scripts, also in another session of the same account |
| **P38.** A *create related record* button made by the CLI is saved with no target and does nothing | Finish it in the button editor ("In the current record", "Always"), then press it |
| A list view's order is `moreSort` (`[{controlId, isAsc}]`); `sortCid` / `sortType` alone do not change it | Write `moreSort`; `sortType` 1 = descending, 2 = ascending |
| A board's column order is the view's `advancedSetting.navsorts` | Set it to the related worksheet's sequence field |
| **16 Dec:** a new worksheet, or a new view on an existing one, starts **closed** for custom roles: records *own only* (20) and the new views unchecked, so the module's users cannot see it | Grant it in each role that needs it (role detail → `sheets[].readLevel`, `views[].canRead` → `AppManagement/EditAppRole` with the full model) and check in Role Debug; on 16 Dec this stored and read back correctly |
| **16 Dec:** `advancedSetting.customdisplay` `"1"` on a table view shows an empty column list | Use the view's own `customDisplay: true` with `displayControls` |
| **27 Dec:** on a phone a table view is a list of cards. The cards show the fields in `displayControls` and the field in `advancedSetting.viewtitle` as heading; without them only the title field, which may be an internal key ([help page](https://help.nocoly.com/view/grid/), *Display Configuration on Mobile*) | Set both for every new table view, and `advancedSetting.appshowtype` `"2"` (two fields a row): without it a card shows only the first three fields. Then look at it on a phone. A list inside a custom page uses the same settings. The columns on a computer come from `showControls` / `customShowControls` and do not change |
| **28 Dec:** `EditAppRole` takes the closed buttons of a role (`unableCustomButtons`) as objects `{"buttonId": …}`; a list of ids is not kept | Send them in that form and read the role back |

## Custom fields (type 54)

| Trap | What to do |
|---|---|
| The field's React code runs in a same-origin frame (`/freefield`) and can call the page's API as the signed-in user: `window.parent.mdyAPI('Worksheet', 'GetFilterRows' / 'GetRowDetail' / 'UpdateWorksheetRow' / 'AddWorksheetRow', …)` | Use it for screens that must react at once (no workflow wait) |
| It can press a custom button: `mdyAPI('Process', 'startProcess', {appId: <worksheet id>, triggerId: <button id>, sources: [rowId]}, {ajaxOptions: {url: md.global.Config.WorkFlowUrl + '/process/startProcess', type: 'POST'}})`. A falsy answer means it did not run (the button's condition) | Poll the record afterwards for the flow's result |
| The camera works in that frame after the user's permission; `BarcodeDetector` exists on Android Chrome but not on Windows Chrome | Ship a fallback reader, and start the camera only on a press on computers |
| The first declaration in the code becomes the component | Keep helpers after it |
| **26 Dec:** `startProcess` does nothing for a button that opens a window (*click type* 3) | Send what the window saves: `UpdateWorksheetRow` with the fields in `newOldControl` and with `btnId`, `btnWorksheetId` and `btnRowId`; works for a role that may only read the worksheet too |
| **26 Dec:** on a phone HAP draws two round arrows over the lower right corner of a record page (class `extraAction`), above everything in the frame | Keep about 90 px free at the right of a bar at the bottom, and put *Close* at the top of a window |
| **26 Dec:** a camera loop that counts a barcode whenever it was gone for one look counts it again and again on a slow device | Count the same text again only after several looks without it and more than a second |
