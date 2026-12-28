# 43 · Simplified Chinese language pack (zh_hans) — re-translated 22 Dec 2026, completed 27 Dec 2026

The user, 22 Dec 2026: "重新翻译 华文语言包 / 要准确". EMS has one app language pack, **zh_hans** (id
`6b1ffa183766307cd0bd1852`, made 14 Dec 2026, last filled 15 Dec by a machine translation of 4,231 items). It
predated Phases 7–8 and round 2, and its wording had errors. It was re-translated in full from the live app.

Builder: `nocoly/build/applang.py` (`export` · `merge <dir>` · `lint` · `plan` · `write` · `check`); dictionary
`nocoly/build/applang_zh_hans.json` (English → 简体中文, plus per-item overrides). Backups of the pack before each
write go to `nocoly/build/backups/` (not committed).

## 1 · How HAP stores a language pack

Read from the HAP web app's own multilingual editor (App settings › Multilingual; its script chunk was read on
22 Dec 2026), then proved with a write that changed nothing and a read-back.

- `AppManagement/GetAppLangs {projectId, appId}` lists the packs; `GetAppLangDetail {projectId, appId, appLangId}`
  returns every item.
- `AppManagement/EditAppLang {projectId, appId, langId, id?, parentId, correlationId, type, data}` saves **one item**
  and answers with the whole pack. There is no batch call and no import. Leave `id` out for a new item.
- An item is found by `correlationId` alone, except a field, found by `correlationId` + `parentId` (its worksheet).
- `data` maps keys to translations. A key the item does not use is stored and ignored.

| Type | What | `correlationId` / `parentId` | Keys (source) |
|---|---|---|---|
| 0 | app | app / — | `name`, `description`; external portal `portalName` (customizeName), `portalTitle` (pageTitle) |
| 1 | menu section (child sections too) | section / app | `name` |
| 2 | worksheet | worksheet / section | `name`, `description`, `recordName` (entityName), `createBtnName` (btnname), `formTitle`/`formSub`/`formContinue` (title/sub/continue), `confirmMsg`/`confirmContent`/`sureName`/`cancelName` (doubleconfirm), `defaultTabName` (deftabname) |
| 3 | custom page | page / section | `name`, `description` |
| 4 | view | view / worksheet | `name`; button-group ids of `detailgroup` (and `listgroup` on a table view) |
| 5 | field | control / worksheet (a sub-worksheet for a subtable's own fields) | `name`, `hintText` (hint), `description` (desc; not for subtable fields), `suffix` (suffix or prefix of a number, amount or formula), option keys (options not from an option set), `otherhint`, `0`/`1` (switch labels), `remark` (remark control's text) |
| 6 | custom button | button / worksheet | `name`, `description`, `completeText` (tiptext), `confirmMsg`, `confirmContent`, `sureName`, `cancelName`, `remark` (remarkname), `hintText` (remarkhint), `templateName_N` |
| 7 | option set | option set / app | `name`, option keys |
| 8 | worksheet chart | report / worksheet | `name`, `description`, chart labels (below) |
| 9 | page rich text or embedded view | component / page | `description` (rich text), `name` (view's config name), `title`, `mobileTitle` |
| 10 | page filter group | component / page | `title`, `mobileTitle`, filter ids (`filterId`, which can be empty: key `""`) |
| 11 | page button group | component / page | `description` (explain), `title`, `mobileTitle`, button ids |
| 12 | page chart | report / page | `name`, `description` (reportDesc), `title`, `mobileTitle`, chart labels |
| 13 | validation rule | rule / worksheet | `message` (the first rule item's message; validation rules only) |
| 14 | workflow | process / app | `name` |
| 15 | workflow node | node / process | `nodename`; `sendmessage` (notify, card and in-app notice nodes); approval and fill-in buttons and texts |
| 16 | role | role / app | `name`, `description` |
| 17 | page tabs | component / page | `name`, tab ids |

Chart labels: `summaryName`, `summaryControl-<id>-name`, `rightYSummaryName`, `xaxes-<id>-name`,
`yaxis-<id>-name`, `rightYaxis-<id>-name`, `ydisplayTitle`, `rightYdisplayTitle`; a pivot table's
`lineSummaryName`/`columnSummaryName` (+ `…Control-<id>-name`), `line-<id>-name`, `column-<id>-name`; quadrant,
funnel and progress labels. Only renamed labels have a source text.

The workflow editor lists only nodes a user sees: start nodes and notification nodes
(`translator/getProcessTranslatorList`, `translator/getProcessTranslator` on the workflow API).

## 2 · How the app chooses a pack

The app shows a pack when the **account's app language** (Account settings, item 20; set by the globe icon at the
bottom of the app's menu) is that pack's language. The globe saves the account's app language **and** its interface
language (`editAccountSetting` 20 and 6). On 22 Dec 2026 the account's app language was `en` (the app's base
language) and its interface language Traditional Chinese, so the app showed English. Neither was changed.

To look at the pack in a browser without changing the account, `zh_view.js` (scratch helper, not committed) opens a
throwaway browser that rewrites two answers it receives (`HomeApp/GetApp` gains `langInfo`, `HomeApp/GetAppLangInfo`
names the pack), so the page loads the real pack from the server. Nothing is saved.

## 3 · How it was translated

1. `export` read **8,538 texts** in **5,334 pack items** from the live app (5,079 distinct English strings): the app and
   portal names, 30 menu sections, 155 worksheets, 2,775 fields with their hints, descriptions, units and options,
   332 views, 185 buttons, 40 validation messages, 379 charts, 10 custom pages and their components, 3 option sets,
   32 roles, 626 workflows and 720 workflow nodes (their names and 135 notification texts).
2. A glossary of about 300 terms was fixed first (§4). Odoo's own zh_CN files (`addons/*/i18n/zh_CN.po`, 378 files,
   43,100 strings) matched 1,605 of the 5,079 strings, but they were used as **hints only**: they contain real errors
   (§4) and disagree with each other (e.g. 发票/结算单, 位置/库位).
3. Every string was translated by hand in context (the worksheet, field type and use), in ten parts by module, against
   the same glossary and rules: Simplified characters only; `$…$` placeholders, HTML, codes, names and acronyms kept
   (MyInvois, LHDN, TIN, SST, MSIC, POS, FIFO, AVCO …); labels short, sentences in full-width punctuation; one space
   between Chinese and Latin text.
4. `lint` checked all 5,079: placeholders and HTML unchanged, no Traditional character (OpenCC t2s), no stray English.
   It reports 51 strings, all on purpose: messages that are only a placeholder, brand names (Dymo, ePoS (Epson)) and
   acronyms (MyInvois, SST 10% …).
5. Cross-checks over the whole dictionary: each glossary term used the same way everywhere; strings that differ only
   in case translated alike. Fixed: *Write-off* was 转销 in one part and 勾销 in another (now 勾销); *Tax mode* had three
   renderings (now 计税方式); *Nothing to invoice* (now 无需开票).
6. The same English text with a different meaning in one place gets a per-item override (§5).

Three roles kept the names HAP gave them in Traditional Chinese; their Simplified names are 管理员, 运营者, 开发者.

## 4 · Terms (decided 22 Dec 2026)

Malaysian business usage first, then Odoo's zh_CN where it is right.

| English | 简体中文 | Note |
|---|---|---|
| Invoice · Vendor Bill · Bill | 发票 · 供应商账单 · 账单 | Odoo also uses 结算单; a Malaysian business says 发票 (MyInvois 电子发票) |
| Credit Note · Debit Note | 贷项通知单 · 借项通知单 | Odoo: 退款通知 (wrong: it is not a refund) |
| Amount Due | 未付金额 | Odoo: 到期金额 (an amount can be owed before it falls due) |
| Journal · Journal Entry · Journal Item | 日记账 · 日记账分录 · 日记账项目 | Odoo |
| Account (accounting) · Chart of Accounts | 科目 · 会计科目表 | Odoo mixes 账户/科目 |
| Reconcile · Reverse · Write-off | 核销 · 冲销 · 勾销 | bank transactions: 对账 (已对账, 取消对账) |
| Currency | 货币 | Odoo: 币别 |
| Fiscal Position · Payment Terms · Pricelist | 财政状况 · 付款条款 · 价格表 | Odoo |
| Tax mode (included / excluded) | 计税方式 | |
| Quotation · Sales Order · Request for Quotation | 报价单 · 销售订单 · 询价单 | |
| Lead · Opportunity · Pipeline · Won · Lost | 线索 · 商机 · 管道 · 赢单 · 丢单 | Odoo: Pipeline 渠道 (wrong) |
| Medium · Source · Campaign | 媒介 · 来源 · 营销活动 | Odoo: Medium 中等 (wrong) |
| Location · Transfer · Receipt · Delivery Order | 位置 · 调拨 · 收货 · 交货单 | POS receipt: 小票 |
| Operation Type · Stock Move · Detailed Operations | 作业类型 · 库存移动 · 详细作业 | |
| Reordering Rule · Putaway Rule · Replenishment | 再订货规则 · 上架规则 · 补货 | Odoo: 重订货规则 |
| Quant · On Hand · Reserved · Forecasted | 库存数量 · 在手 · 已预留 · 预测 | Odoo: Quant 量化 (wrong) |
| Lot · Serial Number · Package | 批次 · 序列号 · 包裹 | Odoo: Package 服务包 (wrong) |
| Backorder · Scrap · Physical Inventory | 欠单 · 报废 · 实地盘点 | |
| Manufacturing Order · Bill of Materials · Work Order · Operation (MRP) | 制造订单 · 物料清单 · 工单 · 工序 | |
| Maintenance · Maintenance Request · Equipment | 保养 · 保养请求 · 设备 | Odoo |
| Timesheet · Milestone · Task | 工时表 · 里程碑 · 任务 | |
| Job Position (HR) · Applicant · Time Off · Allocation | 工作岗位 · 应聘者 · 休假 · 休假分配 | contact's job title: 职位 |
| Point of Sale · Session · Opening / Closing Control | 销售点 · 会话 · 开班控制 / 交班控制 | |
| Badge ID · Coach · Child Tags | 工牌编号 · 导师 · 子标签 | Odoo: 徽标 ID, 教练, 儿童标签 (wrong) |

Status words: 草稿 · 已确认 · 已完成 (a Done button: 完成) · 已取消 · 已过账 · 已付款 · 未付款 · 付款中 · 部分付款 · 已冲销.

Workflow names keep their pattern with a full-width colon (*Orders: …* → 订单：…; *Inventory Sub - …* → 库存子流程 - …;
*Invoicing - …* → 开票 - …).

## 5 · One English text, two meanings: per-item overrides

The dictionary translates each English string once. Where one string means different things in different places, the
`overrides` block of `applang_zh_hans.json` sets that one item (key `type|correlationId|key`); 33 of them:

| Where | English | 简体中文 (elsewhere) |
|---|---|---|
| Manufacturing Orders, Tasks, Vehicles › State; Vehicle States' record name | State | 状态 (address: 州/省) |
| Sessions › Opening Date | Opening Date | 开班日期 (Companies: 期初日期) |
| Job Positions, Employees, Mandatory Days, Applicants › Job Position | Job Position | 工作岗位 (Contacts: 职位) |
| Applicants › Availability (a date) | Availability | 可入职日期 (Order Lines: 可用性) |
| Order Lines › Availability option | Incoming | 待入库 (Stock Ledger: 入库) |
| POS Printers › Printer Use option | Receipt | 小票 (stock: 收货) |
| Package History › Operation | Operation | 作业 (MRP: 工序) |
| Manufacturing › Operations worksheet, its view, Work Centers and Bills of Materials › Operations | Operations | 工序 (Inventory: 作业) |
| Equipment › Model · Vehicles › Model, Models' record name | Model | 型号 · 车型 (activities: 模型) |
| Pricelists › Status option | OK | 正常 (confirm buttons: 确定) |
| Activity Plan Steps › Plan | Plan | 计划 (analytic: 方案) |
| Allocations' record name, Time Off › Allocation | Allocation | 休假分配 (Transfer: 分配) |
| Reordering Rules › button | Order | 订购 (POS: 订单) |
| Counted by Method › Counted (cash) | Counted | 清点金额 (Stock: 盘点数量) |
| Stock Moves, Stock › Value (an amount) | Value | 价值 (payment terms, report lines: 值) |
| Invoices › Items (its journal items) | Items | 日记账项目 |
| Work Orders › button | Done | 完成 (statuses: 已完成) |
| POS Orders › button | Invoice | 开票 (fields: 发票) |
| Bank Transactions › button | Unreconcile | 取消对账 (Reconciliations: 取消核销) |

Display only: a pack never changes stored values. Workflows that read an option's English label (e.g. Orders' Discount
Type, `16-orders.md` §16) are unaffected.

## 6 · Result (22 Dec 2026)

| Step | Result |
|---|---|
| Backup before writing | `build/backups/applang_zh_hans_2026-12-22_before.json` (4,231 items) and one per `write` run |
| `write` | 3,492 items saved (1,265 new, 2,227 changed), 4,686 texts changed; 0 failed; read back: all as sent |
| Items left as they were | 1,842 whose translation was already the same |
| `check` (export again, plan) | clean: all 8,538 texts hold the dictionary translation; 0 untranslated |
| Pack | 5,496 items (4,231 before); about 160 items of deleted objects (old fields, workflows, the barcode worksheets) were left; they show nowhere |
| Browser (Simplified Chinese preview, §2) | Orders, Invoices, Transfer, Manufacturing Orders, Employees, Time Off, Bank Transactions lists and records, Leads, Sales Operations and Inventory Operations dashboards: menu, views, filters, columns, form labels, statuses, buttons and tabs in Chinese; overrides shown (Employees › 工作岗位, Manufacturing Orders › 状态, Invoices › 日记账项目, 计税方式) |

Found while writing: **copied workflows share node ids** (*Check Availability* and *Inventory Sub - check
availability*, *Unreserve* and its sub, *Roll the lines up …*): the pack holds one node item per workflow, and the app
reads a node by its workflow. `applang.py` therefore finds a node, a field and a page chart by id **and** parent.

## 7 · Seeing the app in Chinese

A user picks the app language with the globe icon at the bottom of the app's menu (简体中文). That saves the
account's app language and also its interface language. Nobody's settings were changed here.

## 8 · After the app changes

New fields, buttons or workflows have no translation until added:

1. `applang.py export` then `applang.py plan`: *texts with no translation* lists them. Texts that users never see (hidden
   fields, names of workflows and of their steps, *(Service)*, *ZZ …* and *TEST* objects, texts that are only a placeholder)
   are left out and only counted. An English text that was reworded stands in the list again: give it a new Chinese one.
2. Add each English text to `applang_zh_hans.json` › `strings` (or an override), following §4 and §5.
3. `applang.py lint` (OpenCC on the path checks Traditional characters), `write`, `check`.
4. In a cloud session there is no `~/.hap-venv`: run the script with `python3`, where `hap_cli` is installed.

## 9 · What was added on 27 December 2026

The test of 26–27 December (E2E-NEW-B28) found English words on the Chinese screens. Somebody had filled the pack for
about 3,200 newer texts on 22–25 December without writing them into the dictionary, and what was built after that had no
Chinese. The dictionary now holds both.

| | |
|---|---|
| Texts in the app | 17,837 (8,538 on 22 December) |
| Without a Chinese text | 3,706, of which users see 1,136 |
| Added | all 1,136, and 99 others whose words were known. 284 English texts were translated by hand; the others stood in the dictionary or in the pack already |
| Corrected | 80 texts, most of them because their English had been changed after the translation: 8 headings of the page *Settings* (*Invoicing* read 仓库设置), names of pages, descriptions, and 20 notices whose placeholders were no longer those of the English text |
| Left without Chinese | 2,471 that users never see: 1,273 of hidden fields, 679 names of workflows, 409 names of steps, 110 of service, *ZZ* and *TEST* objects or only a placeholder |
| Dictionary | 5,079 → 8,583 texts (3,159 taken over from the pack as they were), 33 → 48 overrides |
| Saved | 887 items (342 new, 422 changed, 123 the same), 0 failed; read back as sent; `check` clean. Compared with the backup: nothing outside the plan changed, no text lost |
| Backup | `build/backups/applang_zh_hans_20261227-064553.json` |
| Browser (Chinese preview, §2) | Menu, page *Settings*, an order and a lead: names, headings, buttons, menu sections and button groups in Chinese. In English stay the words of HAP itself, the names of records (stage *New*, pricelist *Default*) and values that a formula writes (*Activity State*: *Today*). *More Actions* and *Other Ways to Send* were not offered on the order opened: only read back from the pack |

New terms:

| English | 简体中文 | Note |
|---|---|---|
| Operation Deck · Screen Messages · HR | 操作台 · 屏幕消息 · 人力资源 | |
| Plan · Unplan · Planning (work orders) | 排程 · 取消排程 · 排程 | activity plan: 计划; analytic plan: 方案 |
| Planned Start · Planned End · Planned Cost · Real Cost | 计划开始 · 计划结束 · 计划成本 · 实际成本 | |
| Prorated Revenue | 按概率折算收入 | Odoo: 按比例分配的收入 (it is multiplied by the probability) |
| On-time Delivery · On-time Rate (vendors) | 准时到货 · 准时到货率 | the goods arrive |
| Original Invoice Debited | 被借记的原发票 | Odoo: 原始结算单借记 |
| Lots Used · Lots Made · Made In · Used In | 使用的批次 · 产出的批次 · 产自 · 用于 | |
| Outdated BoM · Update BoM · Unbuilds | 物料清单已过时 · 更新物料清单 · 拆解单 | |
| Share (analytic) · Suggested (reordering) · To Do | 份额 · 系统建议 · 待办 | |
| Undo or Stop · More Actions · Other Ways to Send · Discount & Shipping | 撤销或停止 · 更多操作 · 其他发送方式 · 折扣与运费 | button groups |
| the till · CEO · Product Manager | 收银台 · 首席执行官 · 产品经理 | |

New overrides: *Plan* on manufacturing orders 排程, *Remove* in Remove Shipping 移除 (repair parts: 拆除), *Work from* and
*Work to* of POS Presets 开始时间 and 结束时间 (elsewhere 上班时间, 下班时间), *Requests* of maintenance teams 保养请求 (purchase:
询价单数), *Operations* under Settings › Manufacturing 工序; nine others were in the pack already and are now written down.

Found:

- Menu section titles (type 1) and button groups (type 4, the id of the group) can be translated like everything else.
- **201 of the 470 notices have no words of their own**: their text is only placeholders, in 188 of them with a sentence or value that a
  workflow step puts together. The pack cannot translate those; the steps write English. (Read from the texts; no notice was
  sent to try it.) Only a change of the steps could give a Chinese text.
- A notice whose placeholders were repaired in English keeps the old ones in Chinese until its text is given again: run
  `export` and `plan` after such a repair.
- `EditAppLang` does not change the parent of an item that exists. A worksheet that moved to another menu section keeps the
  old one in the pack, which shows nowhere; `plan` no longer reports it.
