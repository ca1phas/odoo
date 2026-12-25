import sys; sys.path.insert(0,'.')
from fixlib import *
log_fix('pos','POS-B6','done','After Cancel Session the till card of the shop says Closed again, with no session behind it.',
'取消班次（Cancel Session）后，该门店的收银台卡片会恢复为 Closed，不再显示有班次。',
objects=['workflow POS - A session that was never used is cancelled 6b1110049f49f7a967839675 (one new step)'],undo="undo('6b1110049f49f7a967839675','6b2b98a9becccd95cf35b4e2')",
test='Opened and cancelled a session on TEST UAT POS Kiosk, then opened a new one.',seen='Station Status Active / Open with POS/2026/00099, 3 seconds after the cancel Closed with no session; the next session shows Active / Open again.',
left='A terminal that was already wrong before today becomes right with its next session or cancel.',records=['Sessions: POS/2026/00099 (removed)','POS System: TEST UAT POS Kiosk till'])
log_fix('pos','POS-B7','done','The first float a shop puts in its drawer is no longer booked as a gain. From the second session on, an opening count that differs from the last closing is booked as before.',
'门店第一次放入收银机的备用金不再记为收益。从第二个班次开始，开班清点与上次关班金额不同时，仍照旧入账。',
objects=['workflow POS Sub - Book a till entry 6b175b917550ca82e60bd924 (new step Another session of the shop that is closed, step What the entry holds)'],
undo="undo('6b175b917550ca82e60bd924','6b2cafa8ffa867db91f7f589') (this also takes back POS-B17)",
test='TEST UAT POS Kiosk, which had no closed session: first float 200.00, closed. Second session opened with 190.00.',
seen='First session: no journal entry at opening or closing. Second session: UPKC/2026/00001 books the 10.00 missing as a loss.',
left='Odoo 19.0 books no opening difference at all; the later ones stay as the workflow was built. The float itself has to be booked by hand as a transfer from the bank. Older entries (UPCA/2026/00001, URCK/2026/00001 and the one of POS/2026/00060) still stand as a gain.',
records=['Sessions: POS/2026/00100, POS/2026/00101','Invoices: UPKC/2026/00001'])
