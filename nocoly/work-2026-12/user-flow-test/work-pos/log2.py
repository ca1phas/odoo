import sys; sys.path.insert(0,'.')
from fixlib import *
till='POS System > field Terminal Cashier Screen (script), version 42'
log_fix('pos','POS-B16','done','While a session is being closed, the till no longer offers Cash in / out. When the window was still open from before, saving a cash move is refused with a message.',
'班次正在关闭时，收银台不再提供 Cash in / out。如果窗口之前已经打开，保存现金进出时也会被拒绝并给出提示。',
objects=[till],undo='Put fixes/backup/till.custom_js.pos-start.js back into the field (this also takes back POS-B10 and POS-B11)',
test='Session POS/2026/00098: cash out of 1.00 while open, then closed 20.00 short with Maximum Difference 5.00, opened the session window again, then Accept the difference and close.',
seen='Open: the button is there and the cash out is booked. Closing Control: no Cash in / out, only the count, the report, Accept and Close. The session closed and posted, no failed run.',
left='The refusal on Save, for a window left open while another screen starts the closing, was not tried.',records=['Sessions: POS/2026/00098','Cash Moves: TEST UAT POS parking 1.00'])
log_fix('pos','POS-B17','done','A card count difference now comes off the bank account the card payments were booked on. The bank ends at the counted amount, the loss is booked, and nothing stays open on the customers\' account.',
'刷卡清点的差额现在从刷卡收款所在的银行账户扣除。银行账户的余额等于实际清点的金额，差额记为损失，应收账款上不再留下未清项。',
objects=['workflow POS Sub - Book a till entry 6b175b917550ca82e60bd924 (two new steps, step What the entry holds)'],
undo="undo('6b175b917550ca82e60bd924','6b2cafa8ffa867db91f7f589') (this also takes back POS-B7)",
test='Session POS/2026/00098: two Mugs by card 55.00, counted 52.00, difference accepted, closed.',
seen='PUPBK/2026/00010 debits 210100 with 55.00, UPBK/2026/00003 credits 210100 with 3.00 against the loss account 999097. Trade Receivable is not touched. The cash difference of 20.00 is booked as before.',
left='Older entries (UPBK/2026/00001 and 00002) still stand on Trade Receivable. A card counted above the payments was not tried.',records=['Sessions: POS/2026/00098','Invoices: UPBK/2026/00003'])
log_fix('pos','POS-B10','partly','Choosing a preset with Return Mode on the till now opens the orders and tells the cashier to press Refund on the old sale. The article can no longer be sold by mistake under the return preset.',
'在收银台选择开启了 Return Mode 的预设时，现在会打开订单列表，并提示收银员在原销售单上按 Refund。不会再误用退货预设把商品卖出去。',
objects=[till],undo='Put fixes/backup/till.custom_js.pos-start.js back into the field',
test='Chose TEST UAT POS Returns on TEST UAT POS Till, then Refund on POS/2026/12/00426, paid out in cash. Before and after it a sale by cash and one by card.',
seen='The orders opened with the hint, the refund carries the preset, 27.50 was paid out as POS/2026/12/00429. Tea 4.60 cash and two Mugs 55.00 card sold as before.',
left='In Odoo 19.0 the preset makes every quantity negative, without an old sale. That is not possible here yet, see POS-B11.',records=['POS Orders: POS/2026/12/00427, 00428, 00429'])
log_fix('pos','POS-B11','partly','The till says why an order with goods coming back cannot be paid and what to do instead, and the key +/-, which led into that dead end, is gone. Goods come back with Refund on the old sale; the new article is a sale of its own.',
'收银台会说明为什么含退回商品的订单不能付款，以及应该怎么做；会让人走进死路的 +/- 键已经去掉。退货请在原销售单上按 Refund，换的新商品另开一单。',
objects=[till],undo='Put fixes/backup/till.custom_js.pos-start.js back into the field',
test='Looked at the keypad of TEST UAT POS Till, sold by cash and card, refunded an old sale.',
seen='No +/- key, sales and refund work. The message and the sign of the total were already in the live script today, put there by somebody else after the second check.',
left='A return without a receipt and an exchange on one order, as Odoo has them, are still to be built. The stock return, the payment check and the closing read the old sale (POS: Return Stock, POS: Apply Payment, POS Sub - Work out what an order posts), and an order has room for one transfer only.')
