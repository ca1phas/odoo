# EMS user-flow test, 24–25 December 2026

**中文摘要。** 我们像真的用户一样，在浏览器里把 EMS 的 11 个模块从头到尾做了一遍：191 个流程、1,730 步。
53 个流程完全没问题，59 个做得完但有不足，79 个有 bug。一共找到 128 个 bug 和 110 处缺少的功能，每一个都由另一个测试员重做过一次。
中文结果页面在 [`artifacts/ems-user-flow-test/index.html`](artifacts/ems-user-flow-test/index.html)：请先下载这个文件，再双击打开（GitHub 上直接点开只会看到代码）。页面可以按模块、负责人和结果筛选。
接下来先修好全部 bug，再补上缺少的功能；进度写在本文件最后的清单里。

**In short.** 191 real jobs in 11 modules were done from start to end in the browser, the way a user does them.
53 work, 59 can be finished but something is missing or needs a way round, 79 have an error in at least one step.
That gave 128 bugs and 110 missing features. A second tester repeated every one of them. Colleagues had already
repaired 5 of them by the morning of 25 December.

## Where to look

| You want | Open |
|---|---|
| The result with filters, every step, and how to see each fault again (Chinese; the steps are in English) | [`artifacts/ems-user-flow-test/index.html`](artifacts/ems-user-flow-test/index.html). Download the file and open it: GitHub only shows its code |
| The same as data | [`artifacts/ems-user-flow-test/data.json`](artifacts/ems-user-flow-test/data.json). After a change run `python3 build.py` in that folder |
| A short list per module, with the state of each repair | *The list*, at the end of this file |

Every finding on the page says what happens, what should happen, who is hurt by it, how to see it again, the cause,
and the workflow, field or view it sits in, with ids.

## The result

EMS was split the way business software is usually sold. 204 worksheets and 25 pages were given to a module; five
trial worksheets and one trial page were left out.

@@MODULES@@

- **Works:** every step was right, with no way round and no failed run.
- **Partly:** the job can be finished, but something is missing, needs a way round, or could not be tested here.
- **Has a bug:** a step gave a wrong result, an error or a failed run, or could not be done.

## The worst ones

**Money and tax**
- FINB-B3: the tax chosen on a new invoice or bill line is replaced by the product's tax after saving.
- FIN-B11, FINB-B2: SST booked from a bank line is not on the SST return. December showed 40.86 too little.
- SALES-B2: a discount typed on a new order line is 0 again about three seconds after saving.
- POS-B13: the payment of a paid till order can be deleted, and the order still says Paid.
- POS-B7: the first cash float of a till is booked as a gain.
- PRJ-B14, PRJ-B20: billed hours can be deleted; hours on a task made with *Create Task* are not billed.

**Goods**
- SALES-B8: goods of an order line that was set to 0 are still delivered.
- WMS-B10, WMS-B11: expired goods are reserved, even first; a serial number that has left can be delivered again.
- WMSB-B8: a receipt can take the wrong reordering rule and cut the link of another customer's delivery.
- WMSB-B9: in a warehouse with two receipt steps, customer returns stay at Input.
- PURCHASE-B5: a new price on a confirmed purchase order makes a receipt nobody expects.
- MRP-B17: an order for a variant takes the general recipe, not its own.
- MASTER-B8: a copied product has no variant, so it can never be sold.

**People**
- HR-B9: after a raise the contract dates, contract type, salary structure and working hours are empty.
- HR-B7: claims in the ready-made categories, such as Meals, cannot be booked.

## Whose part it is

The name says in whose workflow, field or page the cause sits. It does not say who has to repair it. A finding with
several names is counted once, under the first.

@@OWNERS@@

## What happens now

On 25 December Travis decided: **repair all the bugs first, then build all the missing features, whoever's part it is in.**

- One object is changed at a time. It is read live first, backed up, changed as little as possible, published, read
  back and tested in the browser with the steps that showed the fault.
- Nothing is deleted. What is no longer needed is switched off or renamed `ZZ obsolete – …`.
- Colleagues build in EMS at the same time. If you are about to change something that is on the list, look at its
  state in the list first. If an object was changed by a colleague in the last half hour, the repair waits.

## Please leave these alone for now

- **Do not validate the receipt UWY/IN/03195** (test purchase order P00309). Through fault WMSB-B8 it carries
  Casimir's reordering rule REO/00135, and validating it could cut the link of Casimir's own order.
- Records named `TEST UAT …` belong to this test. The repairs use them again.
- The warehouses *TEST UAT WMS*, *TEST UAT WMS Branch* and *TEST UAT WMS Recheck B*, the till *TEST UAT POS* and their
  set-up are still in use.

Three entries stand in real journals: PBNK1/2026/00055 was made by mistake and is cancelled; MISC/2026/00013 and
MISC/2026/00014 cancel each other out.

## How it was tested

- Eleven sets of flows were written from the live app and Odoo's own behaviour, one set per module: ordinary days,
  exceptions, corrections and refusals.
- Every step was done in a real browser, then read back from the app, and the run history of the workflows was read
  after every flow. A failed run shows nothing on the screen.
- Between 17:05 on 24 December and 05:07 on 25 December the app had 33 failed runs. Twelve came from this test and are
  explained by the findings. Most of the others are on colleagues' own test records and were not looked into.
- Colleagues changed 68 workflows and added 10 that night, so a finding shows the app as it was at the time written there.

**Not tested:** e-mails and reminders, sending to MyInvois, Stripe, invoices from till orders, switching to another role
(the rights were only read), schedules started by hand, company settings such as the approval limit and the lock
dates, and importing other people's data. They reach people outside, or they change the app for everybody.

