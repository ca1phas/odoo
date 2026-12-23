# Close-out — CRM (Phase 2), December 2026

Run of 14 Dec 2026, 21:40–22:30 app time, in the live app **EMS** (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org Nocoly),
through the Nocoly MCP and hap-cli 0.9.24. Everything is in `worksheets/25-crm.md`. The docs are on
`travis/status_updated` and `19.0`. **No browser was used.** A Purchase session worked in the app at the same time;
it touched none of the CRM worksheets or Orders' controls (compared at the end).

> **Solved 23 Dec 2026: no ticket is needed.** The listing was asked without a view; with the worksheet's own id as
> `viewId` it returns every lead (`worksheets/25-crm.md` §2.3). The note and the ticket draft below are kept as history.

**The one thing to read first: Leads holds 22 records, but no listing returns any of them** — not hap-cli, not the
MCP, not the web app's own list call. The boards and tables may be empty in the browser. Decision 1.

## Your answer — 14 Dec 2026, late: "accept all recommendations"

Recorded as given (`DECISIONS.md` › *CRM close-out decisions*). What came of each (`worksheets/25-crm.md` §8):

| # | Recommendation accepted | State |
|---|---|---|
| 1 | Title back on Opportunity; if Leads still lists nothing, raise it with Nocoly support | **Title done** (pinned save, proved). **Leads still lists nothing** — so the title was not the cause. **The ticket is drafted in Chinese for mingdao.com 服务管理 › 工单反馈 and held at your request** until you add a full-screen screenshot of the empty Leads view (below) |
| 2 | Keep the invented Status as it is | **Recorded** |
| 3 | Keep Recurring Plans hidden | **Recorded** |
| 4 | Campaigns' Stage and Tags *Not built now*; the three UTM worksheets stay in CRM › Configuration | **Recorded** (25 §8) |
| 5 | You name who sells and who manages, and grant *Pipeline* to both roles | **Yours, in the browser** — and grant the five new *Archived* views too |
| 6 | Demo leads after 1 | **Waiting** for 1 — leads seeded now could not be seen |
| 7 | Browser checks | **Yours** — (1) first: does Leads show anything? |
| 8 | Stage buttons and Restore on the other views | **Done** — stage buttons on *My Pipeline*, *Pipeline* and *All Opportunities*; Restore on *Lost* and *All Opportunities*. A first re-save emptied the stage conditions for about a minute; restored from the backup and proved key by key |
| 9 | Disable the old *Quotation* button | **Done** — it shows in no view; kept, not deleted |
| 10 | Place the two new controls and write their descriptions | **Yours, in the browser** |
| 11 | Rename the old one-way *Orders* | **Done** — *ZZ obsolete – Orders (one-way)*; **deleted 15 Dec 2026** (owner: "delete the other ZZ obsolete items too") |
| 12 | Tick Active on the five Mediums | **Nothing to do — the finding was wrong.** They were already active; the listing misreads that checkbox as 0 (record log, `record get` and filters all say 1). *test campaign* is active too |
| 13 | Show Lost Reason on a lost lead | **Done** — visible, with a rule that shows it only while Status is Lost; tested with hap-cli's form check |
| 14 | One CRM tidy-up | **Done** — Proposition unfolded, Won's sequence 70, *No duplicates* off on four titles, Sources 14, Sales Teams Odoo's 7 (two archived), Archive / Unarchive and an *Archived* view on five worksheets, main views showing active records |

### The support note (decision 1) — for you to send

> **Leads worksheet returns no rows in any list.** App EMS `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, worksheet Leads
> `6aad111de43d174ab374fb5f`. The worksheet holds 22 records (`rowCount` 22; a pivot counts them; each opens by id),
> but `GetFilterRows` returns `count 0` with no rows — with no view, with any of its five views, and filtered on one
> record's own id. The MCP's `get_record_list` and the CLI's listing give the same. Other worksheets in the app list
> normally (Lost Reasons `6aacb149e43d174ab374e721`, same feature switches). Changing the title field from a lookup
> back to a text control did not help. When did listing break, and how do we get it back?


### The ticket draft (Chinese, for 工单反馈) — held for your screenshot

Fields: 反馈类型 BUG · 环境 SaaS · 终端 Web · 国际化相关 勾（涉及 Nocoly）· 处理状态 待受理 · 提交人 谢文宏 Travis · 公司 上海万企明道软件有限公司 ·
邮箱 boonhong.chai@nocoly.com · 示意图: your full-screen screenshot of the empty Leads view. Filed with the `mingdao-ticket` skill once you say so.

**标题**
Nocoly 应用中 Leads 工作表的列表查询始终返回 0 行（实际有 22 条记录）

**描述**
【谁/何时/做了什么】Nocoly（www.nocoly.com，组织 Nocoly f887b7cc-6832-416c-8e7e-c730aec70a21）的谢文宏 Travis，2026-12-14 晚在应用 EMS（6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9）中查询工作表 Leads（6aad111de43d174ab374fb5f）的记录。

【复现步骤】
1. 调用 GetFilterRows：worksheetId = 6aad111de43d174ab374fb5f，appId = 6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9，viewId 为空，pageSize 50，status 1。
2. 再分别用该工作表的 5 个视图（如 My Pipeline 6aad1284bd43f55762c7588b、All Opportunities 6aad1284e54d2a34fa4e5862）查询，或按某条记录自己的 rowid 筛选（如 c23d82b3-a6fc-4e77-b49a-086beadb70b9）。
3. 用 MCP 的 get_record_list、hap-cli 的 record list 查询同一工作表。
4. 对比：工作表设置里的 rowCount、透视表（get_record_pivot_data）的计数、按 rowid 打开单条记录。

【预期结果】列表返回 22 条记录，与 rowCount 和透视表一致；视图（看板、表格）显示这些记录。

【实际结果】
- 第 1–3 步全部返回 resultCode 1、count 0、data 为空。
- rowCount = 22，透视表计数 22（含按视图筛选），按 rowid 打开单条记录正常。
- 同一应用的其他工作表列表正常，例如 Lost Reasons（6aacb149e43d174ab374e721），两表的功能开关完全相同。
- 已尝试把标题字段从查找字段（Stage Name）改回文本字段（Opportunity），列表仍为 0。

【影响】Leads 的所有视图（两个看板、两个表格）在界面上很可能都显示为空，CRM 销售管道无法使用；从其他工作表关联选择商机时也可能选不到记录。表里最早的记录创建于 2026-09-21，何时开始无法列出不清楚。

【请协助】确认列表查询为何返回 0 行，以及如何恢复。

### 21 Dec 2026 — the note and the ticket re-drafted (held: **not sent**, for your review)

Design choice 15 of the round-2 plan: you asked for a draft only ("不要发工单给Nocoly 先 draft 给我"). Nothing has been
sent. What changed since 14 Dec, measured on 21 Dec at 18:20–18:40 app time: the **web app lists the leads** —
Leads › All Opportunities shows 共25條 (browser check F22, log p104) — and the fault narrowed to **flat** listings:

| Path | Answer |
|---|---|
| Web app, All Opportunities (grouped by Stage) and My Pipeline (board) | all 25 leads, in 5 stage groups |
| `GetFilterRows` with the browser's own request body (the view groups by Stage), replayed from the API session | 5 groups holding 25 rows |
| `GetFilterRows` flat (no grouped view), the MCP's `get_record_list`, the hap CLI's `record list` | count 0, no rows |
| A pivot on All Opportunities (`get_record_pivot_data`) | 25 |
| Other worksheets of the app, listed flat (Lost Reasons, Stages) | their records, normally |

**The support note (English):**

> **Leads: a flat record listing returns no rows, while grouped listings work.** App EMS
> `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, worksheet Leads `6aad111de43d174ab374fb5f` (25 records). On 21 Dec 2026
> the web app shows them — its views group them by Stage, and `GetFilterRows` with that grouping answers 5 groups
> holding 25 rows, from the browser and from an API session alike. Every flat listing answers `count 0` with no rows:
> `GetFilterRows` without a grouped view, the MCP's `get_record_list`, and the hap CLI's record list. A pivot counts 25;
> each record opens by id. Other worksheets of the app list flat normally. It has been so since at least 14 Dec. Why
> does a flat listing of this worksheet return nothing, and how do we get it back? (Integrations and reports that list
> records flat cannot see the leads.)

**The ticket (Chinese, for 服务管理 › 工单反馈):**

**标题**
Nocoly 应用中 Leads 工作表的「不分组」列表查询返回 0 行（分组查询正常，共 25 条记录）

**描述**
【谁/何时/做了什么】Nocoly（www.nocoly.com，组织 f887b7cc-6832-416c-8e7e-c730aec70a21）的谢文宏 Travis，2026-12-21 在应用 EMS（6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9）中查询工作表 Leads（6aad111de43d174ab374fb5f）的记录。

【复现步骤】
1. 网页端打开 Leads › All Opportunities（视图 6aad1284e54d2a34fa4e5862，按 Stage 分组）：显示 共25條。
2. 用同一个视图调用 GetFilterRows（请求体与网页端一致，带分组）：返回 5 个分组，共 25 行。
3. 不分组查询：GetFilterRows 不带分组视图、MCP 的 get_record_list、hap-cli 的 record list。
4. 对比：透视表（get_record_pivot_data）计数；同一应用其他工作表（如 Lost Reasons 6aacb149e43d174ab374e721）的不分组查询。

【预期结果】第 3 步返回 25 条记录，与网页端和透视表一致。

【实际结果】
- 第 1、2 步正常：25 条。
- 第 3 步全部返回 resultCode 1、count 0、data 为空。
- 透视表计数 25；按 rowid 打开单条记录正常；其他工作表的不分组查询正常。
- 2026-12-14 已发现（当时 22 条，网页端是否正常未确认）；把标题字段从查找字段改回文本字段无效。

【影响】网页端可用；但所有通过开放接口、MCP、CLI 做的不分组查询都拿不到 Leads 数据（集成、导出、自动化读取会出错）。

【请协助】确认 Leads 的不分组查询为何返回 0 行，以及如何恢复。

Fields as before (反馈类型 BUG · 环境 SaaS · 终端 Web · 国际化相关 勾). To be filed with the `mingdao-ticket` skill only on your word.

## Done

| What | Ids | Verified |
|---|---|---|
| Live re-read of all nine CRM worksheets, the Activities group, Orders, both CRM roles, Leads' 8 workflows; hand-off 14's findings re-checked one by one | — | `25-crm.md` §0: 1 and 5 resolved, 6 partly, 14 and 18 changed, the rest stand |
| Requirements from Odoo's 19.0 source and the tenant extracts | — | `25-crm.md` §1 |
| **Orders › Opportunity** (→ Leads, two-way) with **Leads › Orders** as its reverse | `6b1ff60ce65be97d24838107` · `6b1ff60ce65be97d24838108` | Orders 82 → 83, Leads 31 → 32 controls; only these two new, nothing else changed, id by id, at the time and again at the end |
| **New Quotation** button + its workflow | button `6b1ff6527b41a95eb722b976` · workflow `6b1ff65237de72479dfe634b` (v2) | makes a quotation for the lead's customer, linked back (S00155); off without a Contact and on a lost lead; v1 linked nothing and was fixed in place |
| **Pipeline** board (every active lead, by Stage) | `6b1ff713e65be97d24838206` | the four existing views unchanged; its filter counted right (20 of 22) |
| *A won stage wins the opportunity; leaving it reopens it* | `6b1ff6937550ca82e61dc1c1` | tests 5–7, 10 |
| *A restored opportunity drops its lost reason* | `6b1ff6f2406cffbe8aa4ee91` | test 9 |
| Won, Lost, Restore and the four stage buttons — existing, tested | `25-crm.md` §0 | tests 1–4, 8, 9, 13 pass |
| Tests | — | **14 pass · 3 fail (one fixed; the listing and the roles' view grant are yours) · 1 not run** |
| `build/ids.json` | 66 keys added, none changed | compared with the committed file |
| Docs | `worksheets/25-crm.md` (new) · `LIVE-STATE.md` (*CRM in detail*, the counts, the "0 records" correction) · `REVIEWING.md` (rows 14, 25) · `DECISIONS.md` (*CRM — Phase 2*) · `CLAUDE.md` (index, a listing warning) · `README.md` | — |
| Plan pages, republished at their links | Ground-Up Build `1ea5448f-852d-4af9-a467-47878abd6b4b` · 从零搭建 `a09bb196-b60b-4342-9615-e3375b04b679` · Expansion Map `a29cdebd-07c4-421f-9da0-1e28a91cd889` | Phase 2 status; the Chinese page rebuilt from `sources/` |

## Decisions for me

1. **Leads cannot be listed** (`25-crm.md` §2.3). 22 leads exist; every listing answers 0, while the pivot and reads
   by id work. The worksheet's title field is the hidden *Stage Name* lookup, not *Opportunity* — so every lead also
   shows up by its stage name (an order's Opportunity reads "Proposition"). Not proved to be the cause.
   Options: (a) open Leads in the browser; if it is empty, make **Opportunity** the title field again (one control
   save of Leads — in the browser, or approve a version-pinned save here) and look again; if still empty, raise it
   with Nocoly support; (b) raise it with Nocoly support straight away; (c) leave it.
   **Recommend (a)** — the title is wrong either way (Odoo's is the name), and it is a two-minute check.
2. **The invented Status on Leads** (Open · Won · Lost). It is hidden, every button and two views depend on it, and
   since today it stays in step with Stage. Options: (a) keep it as it is; (b) replace it with a computed Won / Lost
   like Odoo's `won_status` (won stage and 100 % → Won; inactive and 0 % → Lost; else Ongoing), re-point the 9 buttons'
   conditions and the 2 views to it, then retire Status as *ZZ obsolete*; (c) delete it now — breaks the buttons and
   views. **Recommend (a) now, (b) in a later tidy-up** — nothing is wrong today, and (b) touches 11 existing objects.
3. **Recurring Plans** — empty, hidden under Activities, nothing points at it; the feature is off in Odoo too.
   Options: (a) keep it hidden as it is; (b) retire it (*ZZ obsolete*, delete later); (c) switch the feature on:
   a Recurring Plan, Recurring Revenue and Expected MRR on Leads and Odoo's four plans.
   **Recommend (a)** — it costs nothing; build (c) for the first client that sells subscriptions.
4. **Campaigns' two missing relations and its menu.** Odoo's campaign needs a Stage (`utm.stage`) and Tags
   (`utm.tag`), and Odoo keeps Campaigns, Mediums and Sources under *Link Tracker*, not CRM. Here a campaign is only a
   label on a lead; nothing fills its Campaign Identifier. Options: (a) record both as *Not built now* until the
   Marketing apps (Phase 9) and leave the three in CRM › Configuration; (b) build UTM Stages and UTM Tags, the two
   relations and a board by stage now; (c) move the three into a menu group of their own now.
   **Recommend (a)** — nothing in Phase 2 uses a campaign's stage, and a menu group for three lookup lists helps no one yet.
5. **CRM roles and their members.** *Salesperson - Personal Pipeline* and *Sales Manager* have deliberate settings
   but no members, and **neither can see the new *Pipeline* board** (views are granted one by one).
   Options: (a) tell me who sells and who manages, and grant *Pipeline* to both roles in the browser; (b) leave
   them empty — everyone works as an administrator. **Recommend (a)**; the view grant is two ticks.
6. **Demo leads for the customer demo.** Today: Teh Li Wei's 15 *TEST MY - …* leads and two other tests, and
   Casimir's *Nocoly SDN BHD* — all invisible until decision 1 is fixed. Options: (a) after 1, seed about ten demo
   opportunities across the four stages for existing demo customers, with a quotation on two of them, and retire Teh's
   test leads; (b) rename Teh's 15 to plain names and use them; (c) no demo leads.
   **Recommend (a)**, after asking Teh whether the *TEST MY* leads are still needed and Casimir what *Nocoly SDN BHD* is.
7. **Browser checks** (`25-crm.md` §6) — none was done: (1) do the boards and tables show leads; (2) the columns,
   folding, and whether a card can be dragged; (3) New Quotation's dialog, toast and S00155 from lead A; (4) where the
   two new controls sit; (5) the Opportunity picker listing leads by stage; (6) Lost's reason dialog, Restore from
   *Lost*, the notice of test 12; (7) the rule *show child table* and the old *Quotation* button.
   Options: (a) you, about fifteen minutes; (b) the reviewer of the December close-out. **Recommend (a)** for (1)
   today — it decides decision 1 — and (b) for the rest.
8. **Stage buttons and Restore on the other views.** The four stage buttons show only on a lead opened from *My
   Pipeline*, Restore only from *Lost*. Options: (a) add *Pipeline* and *All Opportunities* to the stage buttons and
   *All Opportunities* to Restore (each button's views, in the browser); (b) leave them. **Recommend (a)** — on the
   new board a manager cannot move a lead otherwise.
9. **The old *Quotation* button**, beside New Quotation, opens an order through the Contact and does not link it to
   the lead. Options: (a) disable it; (b) keep both. **Recommend (a)**.
10. **Placement and descriptions of the two new controls.** Orders' *Opportunity* is at row 10000, Leads' *Orders*
    at row 9999, neither with a description (writing one is a control save). Proposed: Opportunity in *Other Info*
    after Source Document (Odoo's *Tracking* group), "The opportunity this quotation was made for."; Orders on the lead's
    first tab after Contact, "The quotations and orders made for this opportunity.", alias `order_ids`.
    Options: (a) do it in the browser; (b) approve one version-pinned save of each worksheet here.
    **Recommend (a)** — placement is yours anyway.
11. **Leads' old hidden *Orders*** (`6ab0cb5de43d174ab375368d`, one-way, from September) now shares its name with
    the new reverse. Options: (a) rename it *ZZ obsolete – Orders (one-way)*; (b) keep it. **Recommend (a)**.
12. ~~**All five Mediums read Active unticked**~~ — **wrong**: they were active all along; only the listing reads the
    checkbox as 0 (see *Your answer*). Options were: (a) tick them; (b) leave them. **Recommend (a)** — accepted, and
    found to need nothing.
13. **Lost Reason is hidden on every lead**, so a lost lead does not show why. Odoo shows it on a lost opportunity.
    Options: (a) unhide it and add a rule *show while Status is Lost* (browser, then I can test it); (b) leave it.
    **Recommend (a)**.
14. **Hand-off 14's smaller differences still open**: Sources 8 of Odoo's 14, Sales Teams 2 of 7 (one is *Test*),
    Proposition folded, Won's sequence 4 (Odoo 70), *No duplicates* on four titles Odoo does not constrain, no
    Archive / Unarchive and no *Archived* view. Options: (a) one CRM tidy-up run, approved as a batch, after 1;
    (b) leave them. **Recommend (a)**.

## TEST records to delete

**Kept (user, 21 Dec 2026: "测试数据 不需要删").** The test data stays in the app; nothing listed below is deleted, and the steps that delete it are not run.

Made by this run on 14 Dec 2026. Delete the two quotations first, then the four leads, then the customer and the lost reason. The
quotations have no lines, no delivery and no invoice.

| Worksheet | Record | Id |
|---|---|---|
| Orders | **S00154** — Quotation for *TEST CRM 25 customer*, Source Document *TEST CRM 25 - lead A …*, made by New Quotation v1 (its link repaired by hand) | `d8740fe4-4ff8-4216-a544-a5c04b40f729` |
| Orders | **S00155** — the same, made by New Quotation v2 | `9a7394cf-cba3-4875-8adc-a20df4052c71` |
| Leads | *TEST CRM 25 - lead A (pipeline and quotation)* — Proposition, Open | `c23d82b3-a6fc-4e77-b49a-086beadb70b9` |
| Leads | *TEST CRM 25 - lead B (lost and restored)* — Lost | `9ab4804f-c603-47fd-ab23-bf648ad51e36` |
| Leads | *TEST CRM 25 - lead C (stage moved outside the buttons)* — Won | `4ecd1936-2a9d-4fd7-815f-62e3cb19923e` |
| Leads | *TEST CRM 25 - lead D (no customer)* — New, Open | `c2f22da5-af10-4c8b-881e-bb34d322782c` |
| Contacts | *TEST CRM 25 customer* | `2eb0cc20-a215-4d95-82d9-16c35e923865` |
| Lost Reasons | *TEST CRM 25 lost reason* — made late that evening to test Archive / Unarchive; active | `0907d074-4385-48b8-a96d-079aaa36e29c` |

Not ours (decision 6): Teh Li Wei's 15 *TEST MY - …*, *new test* and *test newly gen* leads (Sep 2026), and
Casimir Chiong Ming Yuan's *Nocoly SDN BHD* (17 Nov 2026) — their ids are not listed because no listing returns
them; find them by name once decision 1 is settled.
