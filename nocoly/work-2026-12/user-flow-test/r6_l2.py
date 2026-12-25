from fixlib import *
log_fix('finance','FIN-B5','done',
"Dedicated Payment Sequence of a journal now works. With the tick on, payments are numbered in a series of their own (PTFB/2026/…); with the tick off they take the next number of the journal itself (TFC/2026/00001). A new bank, cash or credit card journal starts with the tick on, as in Odoo.",
"日记账的 Dedicated Payment Sequence 现在有效。勾选时，付款使用自己的编号序列（PTFB/2026/…）；不勾选时，付款使用日记账本身的下一个编号（TFC/2026/00001）。新建的银行、现金或信用卡日记账默认勾选，与 Odoo 一致。",
objects=['workflow Payments: number it, and the invoice follows 6ac47926a7d6780599905412, steps Its journal, for the series (new) and The number\'s prefix','field Journals › Dedicated Payment Sequence 6aa9dabcbd43f55762c6f432, default now on'],
undo="undo('6ac47926a7d6780599905412','6b2dfa67ffa867db915cfdf7'); set the default of the field back to off",
test='Paid DTFS/2026/00001 (5.00) through TEST UAT FIN Cash, tick off, and TFS/2026/00052 (8.00) through TEST UAT FIN Bank, tick on.',
seen=open('r6_seen.txt').read().strip(),
left='The real journals Bank, Stripe and Cash have the tick on, so their payment numbers go on as before. The UAT and TEST bank and cash journals with the tick off start to number payments in the journal\'s own series; numbers already given stay. A draft entry typed in the same journal was not tried; it draws from the same tickets as the payments.',
records=['TFC/2026/00001','payment of TFS/2026/00052'])
