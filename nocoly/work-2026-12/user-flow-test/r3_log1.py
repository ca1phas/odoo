from fixlib import *
log_fix('crm','CRM-B15','done',
"A deal added with + under a month on Forecast now stands in that month and gets the last day of it as Expected Closing. If a closing date is typed on the new deal, that date counts and the deal goes to its month.",
"在 Forecast 某个月份下按 + 新增的商机，现在会留在该月份，并以该月最后一天作为 Expected Closing。若新增时自己填了日期，则以所填日期为准，商机归到该日期的月份。",
objects=['field Leads > Month 6ab607357d58b0f44955a488 (computed default removed; the workflow already fills it)','workflow CRM - An opportunity moved to another month closes in that month 6b2abf90fde3866cd86e7a00 (one step added, code step extended)'],
undo="undo('6b2abf90fde3866cd86e7a00','6b2ac5b6becccd95cfb9df3b'); put the old default of Month back from fixes/backup",
test="Browser: + under April and September without a date; + under July and August with 15 Mar 2027 typed; an ordinary deal with a date from All Opportunities; a card dragged from September to June; run history",
seen="April gave 30 Apr 2027, September 30 Sep 2027; the two with a typed date kept 15 Mar and stand in March; ordinary deal of 12 June stands in June; the dragged card got 30 Jun 2027; all runs done. Cause was the computed default of Month, which emptied the column's month, not that the field is hidden",
left="A deal that has a closing date and is dragged to another month within about 20 seconds of being made keeps its date. Deals made with + before today without a date are not corrected. Test records r3 race 1 and 2 were made before the workflow was changed and have a month and a date that differ.",
records=['TEST UAT CRM r3 April before / April after / May but Feb / June typed / race 1 / race 2 / self 1 / self 2 / both 1 / both 2 / plain'])
log_fix('crm','CRM-B16','done',
"The Forecast cards and records now offer New Quotation instead of the retired Quotation button. The quotation is linked to its opportunity and counted there.",
"Forecast 的卡片和记录现在显示 New Quotation，不再显示已停用的 Quotation 按钮。生成的报价单会关联到该商机并计入其数量。",
objects=['view Leads > Forecast 6ab61cc1805aef7032863dcc (card and record buttons)'],
undo='put 6ab0cbf4bd43f55762c78575 back in place of 6b1ff6527b41a95eb722b976 in actioncolumn and detailgroup of the view (backup in fixes/backup)',
test='Browser: Forecast, New Quotation on the card of a test deal, Make Quotation; order and deal read; buttons looked for on My Pipeline and Lost',
seen='S00888 has the opportunity and the customer; the deal shows Quotations 1. Only New Quotation stands on the cards; no old button on My Pipeline or Lost',
left='New Quotation is offered only when the deal has a Contact. Quotations made earlier with the old button (e.g. S00748, S00774) stay without an opportunity.',
records=['S00888','TEST UAT CRM r3 June typed'])
