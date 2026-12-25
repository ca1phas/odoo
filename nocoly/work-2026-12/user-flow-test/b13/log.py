import sys; sys.path.insert(0,'.')
from fixlib import *
log_fix('finance','FIN-B13','done',
"The SST on a purchase that cannot be claimed back is now part of the cost of an office: it is shared like its line. 1,000.00 with 10% G shared 60 and 40 gives -660.00 and -440.00, as the books hold.",
"不能抵扣的采购 SST 现在计入办公室成本，按该行的比例分摊。1,000.00 加 10% G，按 60 和 40 分摊，得 -660.00 和 -440.00，与账上一致。",
objects=["workflow Invoicing Sub - One analytic distribution becomes an analytic line 6b292f8bf628c04aa3162fb0: new step The line's taxes 6b2e0b2dbecccd95cfb4b4c1, step Its share"],
undo="undo('6b292f8bf628c04aa3162fb0','6b2ab208fde3866cd86581e5')",
test="Browser: bill 1,000.00 with 10% G shared 60/40, confirmed, reset to draft, 70/30, confirmed again; bill with 10% G and a tax that has its own account, plus a line without tax; its credit note; an ordinary sale of 2,000.00 with 8% S. The code was first tried outside the app (20 cases, all right).",
seen="Before -600.00 and -400.00 (Odoo: -660.00 and -440.00). After -660.00 and -440.00; after the reset none; then -770.00 and -330.00. Mixed bill: -1,100.00 (the 80.00 on 479900 stays out) and -50.00; credit note +1,100.00 and +50.00; sale +2,000.00 as before. All runs done, none failed or stopped.",
left="13 bills posted earlier (17 analytic lines) still lack the SST; Reset to Draft and Confirm writes them again. Odoo writes the share of the SST as an analytic line of its own, here it is in the amount of the line: the sum is the same. A tax whose own account is a cost or income account is not shared (no tax is set up that way today).",
records=['TFP/2026/00019','TFP/2026/00020','RTFP/2026/00002','TFS/2026/00047'])
