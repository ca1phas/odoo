from fixlib import *
log_fix('finance','FIN-B14','done',
"The share of a posted or cancelled invoice or bill can no longer be changed: Invoice, Invoice Line, Analytic Account and Percentage are closed, like the document itself. After Reset to Draft they are open again, and Confirm writes the analytic lines with the new share.",
"已过账或已取消的发票、账单，其分摊不能再修改：Invoice、Invoice Line、Analytic Account 和 Percentage 与单据一样被锁定。Reset to Draft 后可再次修改，重新 Confirm 时按新的比例写入分析明细。",
objects=['rule "A share of a posted or cancelled document is closed for editing" 6b2e2fb5bb0a1fd6d9c6eae5 on Analytic Distributions','hidden field Invoice Status (Service) 6b2e2fac4c38d63d3e83fcb4 on Analytic Distributions'],
undo='Switch the rule off.',
test='Share of TFP/2026/00018: opened on its own page and by a click from the bill, posted; Reset to Draft, 60 changed to 50, Confirm.',
seen='Posted: the four fields are read-only. Draft: open. After Confirm the analytic line is -550.00 (50 % of 1,000.00 and its SST that cannot be claimed) and the share is closed again. All 31 older shares of posted or cancelled documents got their status and are closed too.',
left='Shares of sales and purchase orders were not part of this and stay open.',records=['TFP/2026/00018'])
