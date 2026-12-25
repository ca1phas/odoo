import json
N,R,A,X='normal','refusal','automation','cross-module'
flows=[]
def flow(id,name,who,goal,kind,start,steps,covers,basis):
    flows.append(dict(id=id,name=name,who=who,goal=goal,kind=kind,start=start,
        steps=[dict(no=i+1,do=d,where=w,expect=e,type=t) for i,(d,w,e,t) in enumerate(steps)],covers=covers,basis=basis))
SAFE="Checked right before every confirmation of a customer document: Companies > Send on Confirm is off, so nothing goes to MyInvois."

# ───────────────────────── set-up ─────────────────────────
flow('FIN-01','Open the books of a new branch: accounts and journals','Accounting administrator',
 'A new branch gets its own accounts, journals and ways to pay, and what is still in use cannot be put away by mistake.','setup',
 ['Everything is made in this flow. All names start with TEST UAT FIN, so every later flow has its own books and no colleague\'s figures move.'],
 [
 ('Add the accounts (every name starts with TEST UAT FIN), each with its Type: 511900 Sales and 511910 Export sales (Income); 612900 Purchases (Cost of Revenue); 639900 Office costs, 639910 Insurance, 639920 Bad debts, 639930 Bank rate difference and 690900 Unused (Expenses); 459900 Accruals (Current Liabilities, Payment Reconciliation ticked); 479900 Tax (Current Liabilities); 210900 Bank and 210910 Cash box (Bank and Cash); 210490 Suspense and 210690 Cheques sent (Current Assets, Payment Reconciliation ticked); 230690 Prepaid (Prepayments).','Invoicing > Chart of Accounts > + New',
  '15 accounts saved. Display Name reads the code and the name. Internal Group follows the Type (Income, Expense, Liability, Asset). Debit, Credit and Balance are 0.00.',N),
 ('Add 511900 once more under another name.','Chart of Accounts > + New','Refused: the code is there already. Nothing is saved.',R),
 ('Try the code 5119/00. Then try an account of Type Receivable with Payment Reconciliation not ticked.','Chart of Accounts > + New',
  'Refused both times: "The account code can only contain alphanumeric characters, dots and dashes." and "You cannot have a receivable/payable account that is not reconcilable." Nothing is saved.',R),
 ('Add five journals: Sales (Sales, TFS, 511900, Dedicated Credit Note Sequence on), Purchases (Purchase, TFP, 639900, Dedicated Credit Note Sequence on), Bank (Bank, TFB, 210900, suspense 210490, Dedicated Payment Sequence on), Cash (Cash, TFC, 210910, suspense 210490, Dedicated Payment Sequence off), Entries (Miscellaneous, TFM).','Invoicing > Journals > + New',
  'Five journals saved, Company NOCOLY SDN. BHD. Within a minute Bank and Cash each have two payment methods named Manual Payment, one Inbound and one Outbound, on the journal\'s own account. The other three have none.',A),
 ('Try a sales journal without a Default Account, a bank journal without a Suspense Account, and a journal with the prefix TFS again.','Journals > + New',
  'Refused each time: Default Account and Suspense Account are required, and the prefix is taken. Nothing is saved.',R),
 ('Add the payment method Cheque (Manual Payment, Outbound) to the Bank journal, Outstanding Account 210690 Cheques sent.','Journals > TEST UAT FIN Bank > Incoming / Outgoing Payments','The third line is saved and Pay can offer it later.',N),
 ('Open the saved Sales journal and try to change its Type.','Journals > TEST UAT FIN Sales','Type is closed. Name, accounts and sequence are still open.',R),
 ('Make a draft entry TEST UAT FIN draft accrual in the journal Entries: 639900 debit 60.00, 459900 credit 60.00. Leave it as a draft. Then archive the journal.','Invoices > Journal Entries > + New; Journals > Archive',
  'The draft is saved. The journal stays active and a message says it still has drafts.',R),
 ('Archive the account 690900 Unused and a spare journal (Miscellaneous, TFX). Look for them in both lists, then bring them back. Archive the spare journal again.','Chart of Accounts, Journals > Archive, Unarchive','Archived: they leave the main list, stand in Archived and are not offered on an invoice. Unarchived: they are back.',N),
 ('Archive 210900 Bank, which the Bank journal uses.','Chart of Accounts > Archive','Not archived. The message counts where it is set: 1 journal and its payment methods.',R),
 ],
 ['Chart of Accounts','Journals','Payment Methods','Payment Method Lines','Archive and Unarchive (Chart of Accounts, Journals)','Journals: a new bank, cash or card journal gets its Manual lines (automation)','Invoicing - Company of a new journal (automation)','Chart of Accounts: Payment Reconciliation follows Type (automation)'],
 'addons/account/models/account_account.py:15, :322; account_journal.py:183, :587-611, :686; BUSINESS-RULES.md N27, N31, D2-05; dashes in a code are allowed here on purpose (OLD- codes)')

flow('FIN-02','Set up taxes, payment terms, rounding, export zone and partners','Accounting administrator',
 'The rules an invoice needs are in place, and a wrong rule is refused before anybody uses it.','setup',
 ['Accounts of FIN-01.'],
 [
 ('Add three sales taxes on account 479900: Levy 2% (2 %, Sequence 0, Affect Base of Subsequent Taxes ticked), 8% incl (8 %, Included in Price: Tax Included), 0% export service (0 %, Replaces 8% S). Add one purchase tax Imported service 8% (Base Tax Grids SST02A_10B_A, Tax Grids SST02A_10B_B).','Invoicing > Taxes > + New','Four taxes saved, active, Duplicate name not ticked.',N),
 ('Add Levy 2% again with the same type, scope and country. Then add Tourism tax, Fixed, 10.00 per night, active.','Taxes > + New',
  'Refused both times: the first is a double, the second says that only a percentage is counted on orders and invoices, so it stays archived.',R),
 ('Archive the tax 8% incl and bring it back.','Taxes > Archive, Unarchive','It leaves the main list and the tax picker, then is back.',N),
 ('Add two payment terms: 30 now 70 later (30 percent after 0 days, 70 percent after 30 days) and 2/10 net 30 (Early Discount, 2 %, 10 days, reduced tax on early payment; 100 percent after 30 days).','Invoicing > Payment Terms > + New',
  'Example of the first, for 1,000.00 dated 24 Dec 2026: 300.00 due on 24 Dec 2026 and 700.00 due on 23 Jan 2027. Of the second: 980.00 if paid by 3 Jan 2027, 1,000.00 due on 23 Jan 2027. Neither is ticked Does not add up to 100%.',A),
 ('Try a line of 120 percent, and an early discount of 0 %.','Payment Terms > + New','Refused: "Percentages on the Payment Terms lines must be between 0 and 100." and "The Early Payment Discount must be strictly positive."',R),
 ('Save terms Broken with 30 and 60 percent. Look for them on a new invoice. Archive them, bring them back, archive them again.','Payment Terms > + New, Archive, Unarchive; Invoices > + New',
  'Saved, but ticked Does not add up to 100% within a minute, listed in the view of that name, and not offered on the invoice. (Odoo refuses the save; ticking instead is a recorded decision.)',A),
 ('Add the rounding method 5 sen (0.05, Nearest, profit 999003, loss 999004). First try a precision of 0.','Invoicing > Rounding Methods > + New','0 is refused: "Please set a strictly positive rounding value." With 0.05 it is saved.',R),
 ('Add the Incoterm TUF TEST UAT FIN Incoterm; first try the code TUFX. Archive it and bring it back.','Invoicing > Incoterms > + New','TUFX is refused: at most three characters. TUF is saved, leaves the list when archived and comes back.',R),
 ('Add the fiscal position Export zone: Detect Automatically off, tax 0% export service, account mapping 511900 to 511910, legal note "Export zone, no service tax". First try a zip range with only one end. Archive it and bring it back.','Invoicing > Fiscal Positions > + New',
  'One end only is refused. Then saved; the mapping reads 511900 to 511910. Detect Automatically stays off, so no other customer gets it.',R),
 ('Add the analytic accounts Kuala Lumpur and Penang (Departments), and the reconciliation model Commission (Money In, words "tuf commission", account 511900, tax 8% S, 100 percent). First try the model with 0 and with 120 percent.','Analytic Accounts > + New; Invoicing > Reconciliation Models > + New',
  '"Give an amount above zero." and "Give a percentage up to 100." Then all three are saved; both analytic accounts read Balance 0.00.',R),
 ('Add the customers Kedai Aman (Customer Payment Terms 30 Days, Customer Payment Method Manual Payment of TEST UAT FIN Bank), Bina Jaya, Langkah Mesra, Lambat Bayar and Zon Eksport (Fiscal Position Export zone), the foreign customer Merlion Trading (Singapore), the vendors Kertas Supplies (Vendor Payment Terms 30 Days), Cuci Bersih and Jurong Tools (Singapore). Country Malaysia for the others. No email address, no tax number.','Contacts > + New',
  'Nine contacts saved with Account Receivable 220100 and Account Payable 440100.',X),
 ('Give Kertas Supplies the bank account 5140-1234-5678 and leave Trust Bank Account off. Add the same number again. Add 8888-0001 for NOCOLY SDN. BHD., not trusted (so no invoice proposes it), and set it on the journal TEST UAT FIN Bank.','Contacts > Bank Accounts > + New; Journals','Two accounts saved. The double is refused: "This holder already has an account with this number." 8888-0001 names its journal and is no longer offered to another one.',R),
 ('Add the products Advice (service, 100.00, sales tax 8% S) and Machine part (goods, not tracked, 418.35, sales and purchase tax 10% G), both with income account 511900, Machine part also sold by the dozen (Packagings); expense account 639900 for Advice and 612900 for Machine part.','Products > + New','Both saved, with one variant each.',X),
 ],
 ['Taxes','Payment Terms','Payment Term Lines','Rounding Methods','Incoterms','Fiscal Positions','Fiscal Position Accounts','Reconciliation Models','Analytic Accounts','Bank Accounts','Archive and Unarchive (Taxes, Payment Terms, Incoterms, Fiscal Positions)','Invoicing - The example of payment terms (automation)','Payment Terms: does it add up to 100% (automation)','Taxes: the key and the duplicate check (automation)','Taxes: Replaces keys follow Replaces (automation)'],
 'addons/account/models/account_payment_term.py:157, :171-256; account_tax.py:235; partner.py:112-116; account_cash_rounding.py:22-41; DECISIONS.md Close-out 1; 13-taxes.md (only percentage taxes in use); BUSINESS-RULES.md N30, N33, D2-07')

# ───────────────────────── customer side ─────────────────────────
flow('FIN-03','An everyday invoice, paid in two parts','Invoicing clerk',
 'A customer gets a right invoice with different taxes and a discount, pays in two parts, and the books show it.','main',
 ['FIN-01 and FIN-02.',SAFE],
 [
 ('Start an invoice for Kedai Aman, Invoice Date 2026-12-24, journal TEST UAT FIN Sales, Customer Reference TEST UAT FIN-03. Save.','Invoicing > Invoices > + New',
  'Draft, Number "Draft", Payment Status Not Paid. By themselves: Payment Terms 30 Days with Due Date 2027-01-23, Accounting Date 2026-12-24, Delivery Address Kedai Aman, Fiscal Position MY Domestic, Preferred Payment Method Manual Payment (TEST UAT FIN Bank).',A),
 ('Add a section "Advice in December"; Advice 10 x 100.00 less 10 %, 8% S; a line 3 x 33.33, 5% G; a line 1 x 10.06 with both 5% G and 8% S; a line 1 x 50.00, 0% NA; and a note.','Invoice Lines',
  'Subtotals 900.00, 99.99, 10.06 and 50.00. Untaxed 1,060.05, Tax 78.30, Total 1,138.35. Odoo rounds each tax of a line on its own: 72.00 + 5.00 + (0.50 + 0.80) + 0.00. The section and the note add nothing.',N),
 ('Confirm.','Invoice > Confirm','Posted, number TFS/2026/00001, also the Payment Reference. Amount Due 1,138.35.',A),
 ('Read the journal items.','Invoice > Journal Items','Credit 511900 1,060.05; credit 470200 72.80 (8% S) and 5.50 (5% G); debit 220100 1,138.35 due 2027-01-23. Debit equals credit.',A),
 ('Try to change the customer, a line and the date of the posted invoice.','Invoice','All closed: no Add a row, fields grey.',R),
 ('Press Pay. Read what is proposed, enter 0, then 500.00 dated 2026-12-24.','Invoice > Pay',
  '1,138.35 and the method of the TEST UAT FIN Bank journal are proposed. 0 is refused: "Enter a payment amount greater than zero." With 500.00: payment PTFB/2026/00001, Status Paid, entry debit 210900 and credit 220100 500.00. Invoice Partially Paid, Amount Paid 500.00, Amount Due 638.35, matching number with P.',R),
 ('Press Pay again and take what is proposed.','Invoice > Pay','638.35 is proposed. PTFB/2026/00002. Invoice Paid, Amount Due 0.00, Last Payment Date 2026-12-24, matching number without P. Pay is no longer offered.',N),
 ('Print the invoice and the receipt of the first payment (preview only).','Invoice > Print > Invoice; Payment > Print > Payment Receipt','The invoice shows the company, number, lines, both SST lines, total 1,138.35 and what was paid. The receipt shows 500.00 and the invoice number.',N),
 ('Press Send, read the question and close it. The same with Send Receipt on the payment.','Invoice > Send; Payment > Send Receipt','The question names the customer\'s email. Nothing is sent, Sent stays off. The sending itself is skipped.',N),
 ],
 ['Invoices','Invoice Lines','Journal Items','Payments','Reconciliations','Number Sequences','Number Tickets','Confirm (button)','Pay (button)','Send and Send Receipt (window only)','Invoices: Payment Terms follow the Customer / Vendor (automation)','Roll the lines up into the invoice (automation)','Invoicing Sub - Book one document (automation)','Payments: number it, and the invoice follows (automation)','Invoices: the payment method follows the customer (automation)','Invoice Lines: fill the account of a new line (automation)'],
 'addons/account/models/account_tax.py:1204-1207 with l10n_my/models/template_my.py:32 (round per line); account_move.py:5614-5742, :1250-1342; account_payment_register.py:864; DECISIONS.md Worksheet 06 (number format)')

flow('FIN-04','Unusual prices: tax included, tax on a tax, cash rounded to 5 sen','Cashier',
 'Prices that already hold the tax, a tax that counts in the next one, and a cash sale come out right to the sen.','main',
 ['FIN-01 and FIN-02.',SAFE],
 [
 ('Make a Sales Receipt without a customer in TEST UAT FIN Sales, Tax Included: Advice 2 x 54.00 less 10 %, 8% S, and a line 1 x 99.98, 8% S.','Invoices > + New, Type Sales Receipt','Subtotals 90.00 and 92.57, tax 7.20 + 7.41 = 14.61, Total 197.18.',N),
 ('Choose the Cash Rounding Method 5 sen.','Receipt > Other Info','Within half a minute: Rounding 0.02, Untaxed 182.59, Tax 14.61, Total 197.20.',A),
 ('Change the second price to 99.92.','Invoice Lines','The rounding follows: -0.02, Untaxed 182.50, Tax 14.60, Total 197.10. One rounding line only.',A),
 ('Take the method off, then choose it again and confirm.','Receipt','Without it Total 197.12. With it 197.10. Posted without a customer. Items: credit 511900 182.52, credit 470200 14.60, debit 999004 Cash Rounding Loss 0.02, debit receivable 197.10. The method is now closed.',N),
 ('Pay 197.10 into the Cash journal.','Receipt > Pay','Paid; debit 210910 197.10. The journal has no Dedicated Payment Sequence, so the payment takes the journal\'s own series TFC/2026/... (not PTFC/...).',N),
 ('Invoice Kedai Aman 1 x 100.00, Tax Excluded, with Levy 2% and 10% G. Leave it a draft.','Invoices > + New','The levy counts in the base of the next tax: 2.00 + 10 % of 102.00 = 10.20. Tax 12.20, Total 112.20.',N),
 ('On that draft add Machine part, then change its Unit from Units to Dozens. Take the line off again.','Invoice Lines','418.35 each becomes 5,020.20 a dozen; the total follows. Once the line is off, Total is 112.20 again.',A),
 ('Invoice Kedai Aman 1 x 108.00, Tax Excluded, with the tax 8% incl, which says the price holds the tax.','Invoices > + New','The tax\'s own setting goes before the document\'s: Subtotal 100.00, Tax 8.00, Total 108.00.',N),
 ('Invoice Kedai Aman 123.45 without tax, terms 30 now 70 later, rounding 5 sen. Confirm and read the two receivable items.','Invoices > + New; Journal Items','37.05 due today and 86.40 due in 30 days: Odoo rounds every instalment to what can be paid in cash. Both add up to 123.45.',N),
 ('Open a vendor bill and look for the rounding method. Cancel the drafts of steps 6 and 8.','Bills > + New; Invoice > Cancel','A bill does not offer it. The drafts read Cancelled.',N),
 ],
 ['Invoices (Sales Receipt)','Rounding Methods','Taxes (Included in Price, Affect Base)','Payment Methods','Invoicing - The total is rounded for cash (automation)','Roll the lines up when the tax mode changes (automation)','Invoice Lines: the price follows the Unit (automation)','Cancel (button)'],
 'addons/account/models/account_tax.py:1204-1222; account_move.py:3118-3240 (rounding, loss when the total goes down), :4244, :4337 (payment series); account_payment_term.py:242-250; 13-taxes.md says Included in Price is "carried as data" (17 Sep)')

flow('FIN-05','Sold in instalments, and a discount for paying early','Invoicing clerk',
 'Each instalment is asked for on its day, and a customer who pays early gets the discount with the right tax.','main',
 ['FIN-01 and FIN-02. All invoices are 10 x Advice at 100.00 with 8% S for Kedai Aman, dated 2026-12-24: 1,000.00 + 80.00 = 1,080.00.',SAFE],
 [
 ('Invoice with the terms 30 now 70 later. Confirm.','Invoices > + New','Two receivable items: 324.00 due 2026-12-24 (instalment 1) and 756.00 due 2027-01-23 (instalment 2). Due Date 2027-01-23.',A),
 ('Press Pay on 2026-12-24 and take the proposal. Press Pay again.','Invoice > Pay','First 324.00 is proposed, not 1,080.00: Partially Paid, 756.00 open, the first item closed. Then 756.00: Paid.',N),
 ('Invoice with 2/10 net 30. Confirm, press Pay on 2026-12-24 and take the proposal.','Invoices > + New; Pay','1,058.40 is proposed. Paid in full. Payment entry: debit 210900 1,058.40, debit 680700 Cash Discount Loss 20.00, debit 470200 1.60, credit 220100 1,080.00.',N),
 ('The same invoice again, but the customer pays 1,058.40 on 2027-01-05, after the discount ended.','Pay, Payment Date 2027-01-05','No discount: Partially Paid, Amount Due 21.60.',N),
 ('Then 20.00 comes in on 2027-01-05. Choose Mark as fully paid without an account, then with 639900 and the label Small balance.','Pay','Without an account it is refused. With it: Paid, the payment entry holds 1.60 on 639900 labelled Small balance.',R),
 ('Make terms like 2/10 net 30 with reduced tax Always (upon invoice) and invoice with them.','Payment Terms > + New; Invoices > + New','The tax is reduced on the invoice itself: 8 % of 980.00 = 78.40, Total 1,078.40. Paid by 2027-01-03: 1,058.40.',N),
 ('Make terms with reduced tax Never, invoice, confirm and pay on 2026-12-24.','Payment Terms; Invoices; Pay','1,060.00 is proposed. Debit 680700 20.00, the tax stays 80.00. Paid.',N),
 ('Bill of Cuci Bersih, 500.00 with 8% S, terms 2/10 net 30, dated 2026-12-24. Confirm and pay.','Bills > + New; Pay','529.20 is proposed. Paid. The entry credits 520600 Cash Discount Gain 10.00 and 639900 0.80 (this tax has no account of its own).',N),
 ],
 ['Payment Terms','Payment Term Lines','Pay (button)','Payment difference','Invoices: Due Date follows the Payment Terms (automation)','Invoicing - Amount to pay, as of today (schedule, read only)'],
 'addons/account/models/account_payment_term.py:200-256; account_move.py:5103-5245; account_move_line.py:1099-1160 (tax reduced upon invoice), :3364-3424 (which instalment is proposed); account_payment_register.py:864-874')

flow('FIN-06','Sale abroad in US dollars, paid at another rate','Accountant',
 'An export sale in dollars is booked in ringgit at the day\'s rate, and the exchange difference books itself.','main',
 ['FIN-01 and FIN-02. Rates of Bank Negara Malaysia in the app: USD 4.1835 on 2026-12-22 and 4.1745 on 2026-12-23. No rate is changed.',SAFE],
 [
 ('Invoice for Merlion Trading (Singapore), Invoice Date 2026-12-22, Currency USD, Incoterm FOB, Incoterm Location Port Klang. Look which currencies are offered.','Invoices > + New','Only the currencies that are switched on are offered (USD and SGD today), and not ringgit: empty means ringgit. Currency Rate 4.1835 and Fiscal Position Foreign Trade come by themselves.',A),
 ('Add Machine part x 10 without typing the price.','Invoice Lines','Unit Price 100.00 (418.35 / 4.1835). The tax 10% G becomes EX, the export tax. Untaxed and Total USD 1,000.00, tax 0.00.',A),
 ('Confirm and read the items.','Invoice > Confirm','Debit 220100 4,183.50 (In Currency 1,000.00 USD), credit 511900 4,183.50. Total (MYR) 4,183.50, Amount Due (MYR) 4,183.50.',A),
 ('Pay USD 400.00 dated 2026-12-22, then USD 600.00 dated 2026-12-23.','Invoice > Pay','Payments of RM 1,673.40 and RM 2,504.70. After the first: Partially Paid, USD 600.00 open, no exchange entry. After the second: Paid, nothing open in dollars or ringgit.',N),
 ('Open the match of the second payment and its exchange entry.','Reconciliations; Journal Entries','An entry in the journal Exchange Difference: debit 680200 Loss on Foreign Exchange 5.40, credit 220100 5.40.',A),
 ('Try Reset to Draft on that exchange entry.','Journal Entries > Reset to Draft','Refused: "You cannot reset to draft an exchange difference journal entry."',R),
 ('Take the match with the second payment off. Then put it back with Add on the invoice.','Reconciliations > Unreconcile; Invoice > Add','Off: the exchange entry is reversed by itself, the invoice is Partially Paid with USD 600.00 open. Back: Paid again with a new exchange entry of 5.40. The customer owes 0.00.',A),
 ('Bill of Jurong Tools: Machine part 5 x USD 100.00, tax taken off, dated 2026-12-22. Pay it on 2026-12-23.','Bills > + New; Pay','Booked at 2,091.75, paid with 2,087.25: a gain of 4.50 on 520400. Bill Paid.',N),
 ('On a draft in USD type the rate 4.20, save, then change the Invoice Date to 2026-12-23. Cancel the draft.','Invoices','4.20 stays until the date changes, then 4.1745 comes back.',A),
 ('Look whether the rates of 2026-12-24 have come in after the evening run.','Currency Rates; Currencies','USD and SGD have a rate of 2026-12-24 from Bank Negara Malaysia, and it is their Current Rate. (On a day without rates the last one stays.)',A),
 ],
 ['Currencies','Currency Rates','Incoterms','Reconciliations','Unreconcile (button)','Add (button)','Invoicing - A document\'s Currency Rate follows its currency and date (automation)','Invoicing Sub - Book an exchange difference (automation)','Invoicing - An exchange difference goes with its match (automation)','Invoices: fiscal position from the customer (automation)'],
 'addons/account/models/account_move_line.py:3036-3070; account_move.py:6428; partner.py:154-163; l10n_my/data/template/account.tax-my.csv (EX under Foreign Trade)')

flow('FIN-07','Credit notes and refunds','Invoicing clerk',
 'A wrong or returned sale is taken back in part or in full, and the money goes back if it was paid.','exception',
 ['FIN-01 and FIN-02. Invoices for Kedai Aman with Advice and 8% S in TEST UAT FIN Sales.',SAFE],
 [
 ('Confirm invoice A: 10 x 100.00 = 1,080.00. Press Credit Note with the reason "Two hours too many" and the date 2026-12-24.','Invoice > Credit Note','A draft Customer Credit Note with the same line, Reversal of = A, the reason in its reference. A is unchanged.',N),
 ('Change the quantity to 2 and confirm.','Credit note > Confirm','216.00, number RTFS/2026/00001. Matched with A by itself: A is Partially Paid, Amount Due 864.00. The credit note is Paid. Items: debit 511900 200.00, debit 470200 16.00, credit 220100 216.00.',A),
 ('Confirm invoice B: 5 x 100.00 = 540.00. Press Credit Note and tick Make a new draft to correct.','Invoice > Credit Note','The credit note of 540.00 is confirmed at once, B reads Reversed, and a new draft with the same lines and no number stands ready.',A),
 ('Confirm and pay invoice C: 1 x 100.00 = 108.00. Then make a full credit note and confirm it.','Invoice > Pay, Credit Note','C stays Paid. The credit note is Not Paid with 108.00 open: the customer has money to get back.',N),
 ('Press Pay on that credit note.','Credit note > Pay','A payment out (Send) to the customer of 108.00: debit 220100, credit 210900. The credit note is Paid.',N),
 ('Type a credit note by hand: 2 x 100.00 = 216.00, no invoice behind it. Confirm. On A press Add and choose it.','Invoices > + New, Type Customer Credit Note; Invoice A > Add','Number RTFS/2026/... A names the outstanding credit of 216.00. After Add: A 648.00 open, the credit note Paid.',N),
 ('Take that match off, then add it again.','Reconciliations > Unreconcile; Add','Off: A 864.00 open, the credit note 216.00 open. Added again: 648.00 and 0.00.',N),
 ('Make a draft invoice with one line of -50.00 and confirm it. Then press Switch into invoice/credit note and confirm.','Invoice > Confirm; Switch','Refused: an invoice with a negative total cannot be validated, make a credit note. After the switch: a credit note of +50.00, confirmed under the R series.',R),
 ('The customer was charged one hour too little on invoice C. Look for a debit note.','Invoice','Odoo\'s app Debit Notes makes a draft invoice linked to C, and MyInvois takes it as type 03. If the app has none, the way round is a new invoice without a link.',N),
 ('Try to put a credit note in the journal TEST UAT FIN Purchases.','Invoices > + New','The purchase journal is not offered; were it chosen, "Cannot create a sale document in a non sale journal".',R),
 ],
 ['Invoices (Customer Credit Note)','Credit Note (button)','Add (button)','Switch into invoice/credit note (button)','Unreconcile (button)','Credit Notes (view)','Invoicing Sub - Match a document (automation)','Invoicing Sub - Note a document\'s outstanding credits and debits (automation)'],
 'addons/account/wizard/account_move_reversal.py:111-157; account_move.py:5513-5531 (matched when confirmed), :1320-1335 (Reversed), :5669, :6122-6146; addons/account_debit_note/wizard/account_debit_note.py:72; l10n_my_edi/models/account_edi_xml_ubl_my.py:736 (type 03)')

# ───────────────────────── vendor side, payments ─────────────────────────
flow('FIN-08','The vendor bills of a month','Accounts payable clerk',
 'Bills are entered once, checked by a second person and paid, and small buys are paid from petty cash.','main',
 ['FIN-01 and FIN-02.'],
 [
 ('Enter a bill of Kertas Supplies in TEST UAT FIN Purchases: Customer Reference PS-1001, Invoice Date 2026-12-20, 10 x 20.00 with 10% G on 639900, Review = To Review. First save it without the date.','Bills > + New',
  'Without a date it is refused. Then: 200.00 + 20.00 = 220.00, terms 30 Days, due 2027-01-19, Accounting Date the day of entry (Odoo\'s rule for a bill of this month), Recipient Bank 5140-1234-5678 with a warning that this account is not trusted.',R),
 ('Enter the same bill again: same vendor, same reference PS-1001.','Bills > + New','A notice names the first bill as a possible duplicate, on both. It warns and does not block, as in Odoo. Cancel the second.',A),
 ('Confirm the first bill and read its items.','Bill > Confirm','The next number of TFP/2026/. Debit 639900 200.00 and 20.00 (SST on purchases is a cost here), credit 440100 220.00.',A),
 ('The chief accountant opens the list To Review and presses Review.','Invoices > To Review > Review','The bill stands in the list; after Review it reads Reviewed and has left it.',N),
 ('Two packs were damaged: Credit Note, quantity 2, confirm.','Bill > Credit Note','A vendor credit note of 44.00, RTFP/2026/00001. The bill has 176.00 left.',N),
 ('Pay the rest from the Bank journal.','Bill > Pay','176.00 is proposed. A vendor payment (Send) with the vendor\'s bank account. Bill Paid. Debit 440100, credit 210900.',N),
 ('Enter a Purchase Receipt without a vendor, 45.90 for stationery, no tax, and pay it from the Cash journal.','Bills > + New, Type Purchase Receipt','Confirmed without a vendor. Paid; 210910 goes down by 45.90.',N),
 ('Try to confirm a bill that has no vendor, and a bill in the journal TEST UAT FIN Sales.','Bills > + New','Refused: "The field \'Vendor\' is required..."; the sales journal is not offered for a bill.',R),
 ],
 ['Invoices (Vendor Bill, Vendor Credit Note, Purchase Receipt)','Bills, To Pay and To Review (views)','Review (button)','Credit Note (button)','Bank Accounts','Invoicing - A document that is there already is pointed out (automation)','Invoicing - Recipient bank of a document (automation)','Invoicing - The Accounting Date follows the Invoice Date (automation)'],
 'addons/account/models/account_move.py:5676-5698, :2115-2210, :6778-6810; l10n_my purchase taxes without an account (DECISIONS.md, 21 Dec E#3)')

flow('FIN-09','The payment run, money paid in advance, and payments that go wrong','Accounts payable clerk',
 'Many documents are paid in one go, an advance is used later, and a bounced or wrong payment is put right.','main',
 ['FIN-01 and FIN-02.',SAFE,'Posted bills: Kertas Supplies 100.00 and 150.00, Cuci Bersih 80.00. No tax.'],
 [
 ('Select the three bills and press Register Payments: Bank journal, 2026-12-24, one payment for each customer or vendor.','Invoices > To Pay > Register Payments','Two payments, 250.00 and 80.00, with numbers one after the other; the memo of the first names both bills. All three bills Paid. The message counts 2 payments for 3 documents, 330.00.',N),
 ('Select one open bill and one open invoice together and press Register Payments.','Invoices > Open Documents','No payment is made: customer and vendor documents cannot be paid together.',R),
 ('Invoice Bina Jaya 300.00 and credit it 50.00 with a separate credit note. Select both, one payment for each customer.','Invoices > Open Documents > Register Payments','One payment of 250.00 closes both, as Odoo nets a customer\'s credit notes in a group payment.',N),
 ('Bina Jaya pays 300.00 in advance: a payment without an invoice, memo Deposit. First try -5.','Payments > + New > Confirm','-5 is refused: "The payment amount cannot be negative." 300.00: number PTFB/2026/..., debit 210900, credit 220100.',R),
 ('Invoice Bina Jaya 2 x 100.00 with 8% S = 216.00, confirm, press Add and choose the advance.','Invoice > Add','The invoice names the outstanding 300.00. After Add it is Paid and 84.00 of the payment is still free for the next invoice.',A),
 ('Enter the 300.00 of the same day once more. Do not confirm; cancel it.','Payments > + New > Cancel','A notice names the first payment as a possible duplicate. Status Canceled, no journal entry left.',A),
 ('Pay an invoice of 108.00 by a cheque: Mark as Sent, Unmark as Sent, Mark as Sent, Reject.','Payment > Mark as Sent, Unmark as Sent, Reject','The buttons change with the state. In the end Status Rejected; the entry is left as it is, as in Odoo.',N),
 ('Reset the rejected payment to draft and cancel it.','Payment > Reset to Draft, Cancel','Its entry is Cancelled, the match is gone, the invoice is Not Paid with 108.00 open.',A),
 ('Pay the invoice again with 108.00. Reset that payment to draft, change it to 100.00 and confirm.','Payment > Reset to Draft, Confirm','The payment keeps its number and its entry reads 100.00. The invoice has 8.00 open.',N),
 ],
 ['Payments','Register Payments (button)','Confirm, Reject, Reset to Draft, Mark as Sent, Unmark as Sent, Cancel (Payments)','Add (button)','To Pay, Open Documents, Customer Payments, Vendor Payments (views)','Invoicing - A payment that is there already is pointed out (automation)','Invoicing - Bank account of a payment (automation)'],
 'addons/account/wizard/account_payment_register.py:332-396; addons/account/models/account_payment.py:780-830, :1124-1167; views/account_payment_view.xml:141-163')

flow('FIN-10','Mistakes put right before and after confirming','Invoicing clerk',
 'What is not complete is refused with a clear reason, and a posted mistake can be corrected without losing its number.','exception',
 ['FIN-01 and FIN-02.',SAFE],
 [
 ('Confirm an invoice without lines, then one without a customer.','Invoices > Confirm','Refused, still drafts: "Even magicians can\'t post nothing!" and "The \'Customer\' field is required to validate the invoice."',R),
 ('Draft a bill on 690900 Unused, archive that account, then confirm the bill. Confirm an invoice with the Recipient Bank 8888-0001, which nobody has trusted.','Bills, Invoices > Confirm','Refused: the account TEST UAT FIN Unused (690900) is archived; the company bank account is not trusted. With another account, and without that bank account, both are posted.',R),
 ('Type a Due Date before the Invoice Date on an invoice without terms.','Invoices > + New','Refused: "The due date cannot be before the invoice date."',R),
 ('Select five drafts of Bina Jaya (10.00 to 50.00) and confirm them at once.','Invoices > Drafts > Confirm','All five posted, five different numbers one after the other in TFS/2026/, no gap and no double.',A),
 ('Reset one of them to draft, change 10.00 to 12.00, add a line of 5.00 and take it off again, then confirm.','Invoice > Reset to Draft, Confirm','The total goes to 12.00, 17.00 and back to 12.00. The same number. Items 12.00 on both sides, none left of the old ones.',A),
 ('On a numbered draft look at Journal, Type and the switch button.','Invoice > Reset to Draft','Journal and Type are closed and Switch is not offered.',R),
 ('Pay an invoice of 20.00. Reset it to draft and confirm it without a change. Then reset it, change it to 25.00 and confirm.','Invoice > Pay, Reset to Draft, Confirm','Without a change it is still Paid. After the change the old match is gone: 25.00 open, and the payment of 20.00 is offered under Outstanding Credits. Add brings it to 5.00.',A),
 ('Cancel a draft, look for it in Drafts and Overdue, and bring it back.','Invoice > Cancel, Reset to Draft','Cancelled, in neither list, in no total. Back as a draft.',N),
 ('Look for Cancel and Delete on a posted invoice and on a draft.','Invoice menu','Cancel only on a draft, as in Odoo. No Delete anywhere: documents are cancelled, not deleted (recorded decision).',N),
 ],
 ['Confirm (button, also for several)','Reset to Draft (button)','Cancel (button)','Drafts and Overdue (views)','Number Sequences','Number Tickets','Invoicing - Journal items follow their document (automation)','Invoices: the amounts follow when lines are removed in the form (automation)'],
 'addons/account/models/account_move.py:5648-5750, :6122, :6333-6345, :6448-6460; BUSINESS-RULES.md N22, N24, DEL; DECISIONS.md 16 Sep (number kept)')

# ───────────────────────── ledger ─────────────────────────
flow('FIN-11','Entries by hand at the end of the month','Accountant',
 'Costs count in the month they belong to: accruals are booked, turned back on the first of the next month, and prepaid costs are moved.','main',
 ['FIN-01. All entries are in TEST UAT FIN Entries.'],
 [
 ('Type an accrual: 639900 debit 500.00, 459900 credit 400.00. Confirm.','Journal Entries > + New > Confirm','Refused: "The entry is not balanced." It stays a draft.',R),
 ('Put 500.00 on the credit side and confirm. Look at the figures.','Journal Entries > Confirm','Posted as TFM/2026/00001, Total 500.00. No Amount Due and no payment status, as nobody owes an entry.',N),
 ('Try an item with a debit and a credit, and one without an account.','Journal Entries > Items','Refused: "Wrong credit or debit value in accounting entry!"; the account is required.',R),
 ('It was booked twice: Reverse Entry on 2026-12-24 with the reason "Booked twice". Then press it again.','Entry > Reverse Entry','A posted entry with the sides turned, "Reversal of: TFM/2026/00001, Booked twice". The two items on 459900 are matched. The second time: refused, it already has a reversal.',A),
 ('Book an accrual of 300.00 and reverse it on 2027-01-01.','Entry > Reverse Entry','The reversal is a draft dated 2027-01-01 with Auto-post At Date, and a message says it is confirmed on that day.',A),
 ('Book an accrual of 40.00 and reverse it on 2026-12-25. Look again on the 25th.','Entry > Reverse Entry','Draft on the 24th; confirmed by the night\'s run on the 25th with a TFM number, dated 2026-12-25.',A),
 ('Bill of Kertas Supplies: 1,200.00 copier insurance for 2027 (639910, dated 2026-12-24, no tax), confirmed, not paid. On that cost item press Move to Another Period: 2027-01-01, 100 percent, account in between 230690.','Journal Items > Move to Another Period','Two entries: 2026-12-24 debit 230690 and credit 639910 1,200.00, posted; 2027-01-01 the other way round, a draft that waits. December holds no insurance cost, 230690 holds 1,200.00.',A),
 ('Try the button with 120 percent, with the item\'s own day, and on a receivable item.','Journal Items > Move to Another Period','Nothing is moved, each time with its reason: at most 100 percent; booked on that day already; only a cost or an income can be moved.',R),
 ('Correct a posted entry: Reset to Draft, take one item off, add another, confirm.','Entry','Closed while posted. After the change Total follows the items and the number stays.',N),
 ],
 ['Invoices (Journal Entry)','Journal Items','Reverse Entry (button)','Move to Another Period (button)','Journal Entries (view)','Invoicing - A journal entry\'s Total follows its items (automation)','Invoicing - A reversal is matched with the entry it reverses (automation)','Invoicing - Journal entries dated later are confirmed on their day (schedule, waited for, not run by hand)'],
 'addons/account/models/account_move.py:5614-5757; wizard/account_move_reversal.py:100-137; wizard/account_automatic_entry_wizard.py:27-103, :168; recurring entries stay hidden on purpose (DECISIONS.md:369)')

# ───────────────────────── bank ─────────────────────────
flow('FIN-12','The bank statement of the month is reconciled','Bookkeeper',
 'Every line of the bank statement ends on an invoice, a payment, a cost or an income, and what is unknown stays visible.','main',
 ['FIN-03, FIN-06 and FIN-09 (their payments are waiting at the bank); FIN-11 (its bill of 1,200.00 is still open).','Posted for Langkah Mesra, 8% S: K1 108.00, K2 216.00, K3 432.00, and K4 100.00 without tax.',SAFE],
 [
 ('New statement TEST UAT FIN December for the Bank journal, starting 0.00. Add ten transactions dated 2026-12-24: +500.00 naming Kedai Aman; +300.00 with the number of K3; +324.00 naming Langkah Mesra; -12.00 SERVICE CHARGE DEC; +3.45 HIBAH DEC; +99.50 naming Langkah Mesra; +530.00 TUF COMMISSION DEC; -250.00 naming Kertas Supplies; +4,170.00 TT INWARD naming Merlion; +77.00 UNKNOWN DEPOSIT 7788.','Bank Statements > + New',
  'Computed Balance 5,741.95. Each transaction has a posted entry TFB/2026/...: bank account 210900 against suspense 210490. The statement\'s date is 2026-12-24.',A),
 ('Read what each transaction proposes, without touching anything.','Bank Transactions > To Reconcile','+500.00: the payment of FIN-03. +300.00: K3, 300.00 of 432.00. +324.00: K1 and K2 together. -12.00: Bank Charges. +3.45: Interest Received. +530.00: Commission. -250.00: the payment run. +99.50, +4,170.00 and +77.00: nothing certain, and it says why.',A),
 ('Validate the +500.00, the +300.00 and the +324.00, one by one.','Bank Transaction > Validate one','The payment reads At the Bank Yes. K3 is Partially Paid with 132.00 left. K1 and K2 are Paid with Last Payment Date 2026-12-24. Residual 0.00 on all three.',N),
 ('Select the service charge, the hibah and the -250.00 and press Validate once.','Bank Transactions > Validate','All three reconciled: 12.00 on 631300, 3.45 on 520300, the payment at the bank. A message sums it up.',N),
 ('The customer\'s bank kept 0.50 of K4: add the lines Document K4 100.00 and Write-off 631300 -0.50 to the +99.50 and validate.','Bank Transaction > Bank Reconciliation Lines','K4 is Paid, 0.50 is a bank charge, nothing is left on the transaction.',N),
 ('Read the two lines proposed for the +530.00 and validate them.','Bank Transaction > Validate one','490.74 on 511900 and 39.26 on 470200, booked with the tax 8% S and its tax grids, so the SST return counts them.',N),
 ('The dollars arrive as RM 4,170.00: add the two Merlion payments (1,673.40 and 2,504.70) and a write-off on 639930 for the rest.','Bank Transaction','Write-off 8.10 (loss). Both payments are at the bank, residual 0.00.',N),
 ('On the +77.00 try: Validate with no line; a line for the open bill of FIN-11; a write-off without an account; a line of 100.00 for K3. Take the wrong line off with Remove Line. Press Propose Again.','Bank Transaction','Refused each time with its reason: add the lines; a bill is not paid by money that comes in; choose the account; more than the 77.00 left. Remove Line works while a line is To Apply. Propose Again finds nothing. It stays in To Reconcile.',R),
 ('Try to change amount, date and label of the reconciled +500.00.','Bank Transaction','Closed.',R),
 ('Unreconcile the +324.00, look at K1 and K2, and validate it again.','Bank Transaction > Unreconcile','K1 and K2 are Not Paid again with 108.00 and 216.00, the lines read To Apply. After Validate: Paid.',N),
 ('Three more transactions without telling words: -4.00, +1.00 and +21.60. Press Bank Charges, Interest, and Write Off with the model Commission.','Bank Transaction > Bank Charges, Interest, Write Off','Each is booked and reconciled in one press: 4.00 on 631300, 1.00 on 520300, 20.00 on 511900 with 1.60 tax.',N),
 ('Compare the books with the bank.','Chart of Accounts; Bank Statements','210490 Suspense holds exactly the open 77.00. The statement ends at 5,760.55.',N),
 ],
 ['Bank Statements','Bank Transactions','Bank Reconciliation Lines','Reconciliation Models','Validate one, Validate, Unreconcile, Bank Charges, Interest, Write Off, Propose Again, Remove Line (buttons)','To Reconcile, Needs Attention (views)','Bank Transactions: a transaction keeps its journal entry (automation)','Bank Transactions Sub - Propose what a transaction pays (automation)','Bank Reconciliation Lines: a line reads what it pays (automation)'],
 'addons/account/models/account_bank_statement_line.py:291-318, :390-445, :484-500, :528-553; 39-bank-reconciliation.md (differences 1-11); a model\'s tax: addons/account/models/account_reconcile_model.py')

flow('FIN-13','Cash drawn from the bank, and a cheque that clears later','Cashier',
 'Money between the company\'s own accounts and money still on its way are never counted twice.','main',
 ['FIN-01 (the Cheque payment method), FIN-02.'],
 [
 ('Transfer Money: 200.00 from TEST UAT FIN Bank to TEST UAT FIN Cash on 2026-12-24, memo Petty cash.','Journals > TEST UAT FIN Bank > Transfer Money','Two payments of 200.00, out of the bank and into cash, matched over 210700 Funds in Transit, which is back at its old balance. 210900 -200.00, 210910 +200.00. The message names both payments.',A),
 ('Try a transfer to the same journal, and one of 0.00.','Journals > Transfer Money','No money is moved: "The money has to go to another journal than TEST UAT FIN Bank." and "The amount must be above zero."',R),
 ('Confirm a bill of Cuci Bersih of 150.00 and pay it with the method Cheque, dated 2026-12-22.','Bill > Pay','Bill Paid. The entry credits 210690 Cheques sent, so 210900 does not move yet.',N),
 ('Look at what the bank has not shown.','Payments > Not at the Bank Yet - Vendors; Waiting for the Bank','The cheque of 150.00 and the 200.00 to the cash box stand there, Not yet.',N),
 ('Compare 210910 Cash box with a count: +197.10 (FIN-04), -45.90 (FIN-08), +200.00.','Chart of Accounts > 210910','Balance 351.20.',N),
 ],
 ['Transfer Money (button)','Payments','Payment Method Lines (Outstanding Account)','Not at the Bank Yet - Vendors, Not at the Bank Yet - Customers, Waiting for the Bank (views)','Invoicing - Transfer Money (automation)'],
 'addons/account/models/account_payment.py (outstanding account on the method); account_move.py:1317; EMS\'s own Transfer Money (Odoo 19 dropped is_internal_transfer from the payment form)')

flow('FIN-14','The bank file is loaded, twice, and a wrong statement is found','Bookkeeper',
 'The bank\'s file comes in without typing, nothing comes in twice, and a gap or a wrong balance is shown.','exception',
 ['FIN-12 (statement December ends at 5,760.55) and FIN-13. My own CSV file: 24/12 CHQ 000123 CLEARED out 150.00; 24/12 CASH WITHDRAWAL out 200.00; 25/12 naming Langkah Mesra and K3 in 132.00; 25/12 SERVICE CHARGE out 5.50; 25/12 HIBAH in 1.25; closing balance 5,538.30.'],
 [
 ('Add a layout for the Bank journal: Posted, Narrative, Out, In, Bal, DD/MM/YYYY, comma. First leave out the date column, then the amount columns.','Invoicing > Bank File Layouts > + New','Refused: "Give the column of the date." and "Give the columns of money out and money in, or the column of the amount." Then saved.',R),
 ('New statement of 2026-12-25 for the Bank journal with the file attached. Press Load File.','Bank Statements > Load File','Five transactions with the right day and sign. Starting Balance 5,760.55, Ending Balance 5,538.30, Is Complete and Is Valid Yes, Previous Statement TEST UAT FIN December. Load Result says 5 were added.',A),
 ('Read what the new transactions propose and validate them.','Bank Transactions','The cheque of FIN-13 (150.00), the transfer (200.00), the rest of K3 (132.00), Bank Charges and Interest Received. After Validate: K3 Paid, both payments At the Bank Yes, 210690 Cheques sent 0.00.',N),
 ('Load the same file again.','Bank Statements > Load File','Nothing is added; the result says the five were there already.',R),
 ('Attach a longer file: the same five lines and two new ones (in 88.00, out 1.00). Load.','Bank Statements > Load File','Only the two new lines are added. Ending Balance 5,625.30.',A),
 ('Attach a file whose headings do not fit the layout and hold no date or amount. Load.','Bank Statements > Load File','Nothing is added, and the reason tells to compare the columns.',R),
 ('Type an Ending Balance that is 10.00 too high, then put it right.','Bank Statements','Is Complete No, and Problem names the balance it should have. It stands in With a Problem. After the correction both are gone.',N),
 ('Third statement with a Starting Balance of 1.00.','Bank Statements > + New','Is Valid No: the starting balance does not match the ending balance of the statement before.',N),
 ('Add a wrong transaction of -9.99 to it and delete it.','Bank Transactions > Delete','Its journal entry is cancelled and the Computed Balance goes back.',A),
 ('Try to change the journal of a statement that has transactions.','Bank Statements','Closed.',R),
 ],
 ['Bank File Layouts','Bank Statements','Load File (button)','With a Problem and Not on a Statement (views)','Bank Statements: a statement takes its place in the journal (automation)','Bank Transactions: a deleted transaction cancels its journal entry (automation)'],
 'addons/account/models/account_bank_statement.py:118-217, :321; 38-bank-statements.md (differences 2, 3, 8, 10); loading bank files is Odoo\'s paid edition (account_bank_statement_import)')

# ───────────────────────── receivables, analytics, fiscal position ─────────────────────────
flow('FIN-15','Customers who owe us money','Credit controller',
 'Late payers are found, written to and called, a dispute is kept apart, and a lost debt leaves the books.','main',
 ['FIN-02. Posted for Lambat Bayar, no terms: S1 1,000.00 dated and due 2026-11-05; S2 540.00 dated and due 2026-12-04; S3 324.00 dated 2026-12-11, due 2027-01-10; and a payment of 200.00 on 2026-12-24 without an invoice.',SAFE],
 [
 ('Look at the lists.','Invoices > To Collect, Overdue','To Collect: S1, S2, S3. Overdue: S1 and S2 only.',N),
 ('S2 is disputed: tick Disputed.','Invoice S2','Saved on a posted invoice.',N),
 ('Make a statement of account.','Contacts > Lambat Bayar > Statement of Account','Total Due RM 1,664.00, Overdue RM 1,540.00. Not Due 124.00 (324.00 less the free 200.00), 1 to 30 Days 540.00, 31 to 60 Days 1,000.00. Four lines, S2 marked as disputed. Sent is off.',A),
 ('Print it (preview). Press Send Statement, read the question and close it.','Statements of Account > Print, Send Statement','The print shows the same four lines and totals. Nothing is sent. The sending is skipped.',N),
 ('Read the reminder levels and work out, with the live code and these invoices, which reminder is due.','Invoicing > Reminder Levels; workflow read only','15, 30 and 45 days. S1 is 49 days late: Final Reminder, and S2 is left out because it is disputed. The button Send Reminder is not pressed: skipped, unless the test lead allows it (see not covered).',A),
 ('Plan a call for tomorrow on S1 for Boon Hong Chai (Travis). Then make an activity plan of two steps for invoices and launch it on S1.','Invoice > Schedule Activity, Launch Plan','The call stands under Activities of S1; the plan adds two more, all for Travis.',X),
 ('S1 is paid: Pay 1,000.00. Make the statement again.','Invoice > Pay; Contacts > Statement of Account','S1 has left Overdue. Total Due 664.00, Overdue 540.00.',N),
 ('S2 is lost: entry debit 639920 Bad debts 540.00, credit 220100 540.00 for Lambat Bayar. On S2 press Add.','Journal Entries > + New; Invoice S2 > Add','S2 is offered the entry\'s credit. After Add: Paid, 0.00 open. The customer owes 124.00.',N),
 ],
 ['To Collect, Overdue, Not Sent (views)','Statements of Account','Statement Lines','Reminder Levels','Statement of Account (button on Contacts)','Send Statement (window only)','Schedule Activity, Launch Plan (buttons)','Add (button)','Invoicing Sub - Make a statement of account (automation)'],
 'Statements and reminders are Odoo\'s paid edition (account_followup); the arithmetic follows the due dates. addons/account/models/account_move.py:1320-1335 (Paid when set off against an entry); views/account_move_views.xml:1745-1750 (Overdue)')

flow('FIN-16','Costs and income shared between two offices, 60 to 40','Management accountant',
 'Every cost and sale of an office shows on its analytic account, once, also after a correction.','main',
 ['FIN-02 (Kuala Lumpur and Penang).',SAFE],
 [
 ('Bill of Kertas Supplies: 1,000.00 with 10% G on 639900. Share the line 60 % Kuala Lumpur, 40 % Penang. First try a share of 120.','Bills > Analytic Distribution','120 is refused (0 to 100). Two shares saved.',R),
 ('Confirm and read the analytic lines.','Bill > Confirm; Analytic Lines','Category Vendor Bill, dated as the bill. The SST on this purchase is a cost, so Odoo shares it too: Kuala Lumpur -660.00, Penang -440.00.',A),
 ('Reset the bill, change the shares to 70 and 30, confirm.','Bill > Reset to Draft','The old lines are gone. -770.00 and -330.00, no doubles.',A),
 ('Invoice Kedai Aman 10 x 200.00 with 8% S, 100 % Kuala Lumpur. Confirm.','Invoices > Analytic Distribution','+2,000.00 on Kuala Lumpur (the SST collected is not income).',A),
 ('Credit two of the ten.','Invoice > Credit Note','The credit note takes the share along: -400.00.',A),
 ('Move 50.00 of cost from Kuala Lumpur to Penang by hand: +50.00 and -50.00. Try a line without amount and quantity.','Analytic Lines > + New','"Enter an amount or a quantity." The two lines are saved. Kuala Lumpur 2,000.00 - 400.00 - 770.00 + 50.00 = 880.00; Penang -330.00 - 50.00 = -380.00.',R),
 ('Untick Active on Penang and confirm a draft bill that names it. Tick it again.','Analytic Accounts; Bill > Confirm','Refused: an analytic account of the bill is archived.',R),
 ('Look at the shares of a posted bill.','Bill','No button to add a share.',R),
 ],
 ['Analytic Accounts','Analytic Lines','Analytic Distributions','Invoicing - A posted invoice writes its analytic lines (automation)','Invoicing - An invoice set back to draft drops its analytic lines (automation)','Analytic - The shares of a deleted invoice line go with it (automation)'],
 'addons/account/models/account_move_line.py:3258-3315; account_tax.py:2354-2358 with :5416-5421 (a tax without an account is shared like its line); 42-round2-features.md D6')

flow('FIN-17','A customer with special tax rules','Accountant',
 'The right tax and account come by themselves for a customer in an export zone, and a late change can be put right in one press.','exception',
 ['FIN-02 (Export zone replaces 8% S by 0% export service and 511900 by 511910).',SAFE],
 [
 ('Invoice Zon Eksport, whose card carries Export zone: Advice 5 x 100.00.','Invoices > + New','Fiscal Position Export zone. The line has 0% export service and account 511910. Total 500.00.',A),
 ('Confirm it and print it (preview).','Invoice > Confirm, Print','Credit 511910 500.00, no tax. The print carries the note "Export zone, no service tax".',N),
 ('Invoice Kedai Aman: Advice 10 x 100.00 = 1,080.00. Then choose Export zone by hand.','Invoice > Other Info','The lines keep 8% S, and the button Update Taxes and Accounts appears.',N),
 ('Press Update Taxes and Accounts.','Invoice > Update Taxes and Accounts','0% export service, account 511910, Total 1,000.00. The button is gone.',N),
 ('Put MY Domestic back and press the button again.','Invoice','8% S, 511900, 1,080.00.',N),
 ('On the same draft change the customer to Merlion Trading.','Invoice','Fiscal Position Foreign Trade, delivery address Merlion. Payment Terms are empty, as Merlion has none. Service tax 8% S has no replacement there, so it stays, as in Odoo 19. Cancel the draft.',A),
 ],
 ['Fiscal Positions','Fiscal Position Accounts','Update Taxes and Accounts (button)','Invoices: swap the taxes of lines saved before the fiscal position (automation)','Invoicing - A changed customer brings their own delivery address (automation)','Invoices: Payment Terms follow a change of Customer / Vendor (automation)'],
 'addons/account/models/partner.py:154-166; l10n_my/data/template/account.fiscal.position-my.csv')

# ───────────────────────── reporting ─────────────────────────
flow('FIN-18','Month end: the reports agree with the ledger','Chief accountant',
 'Trial balance, profit and loss, balance sheet, ledgers and aged lists show what was booked, no more and no less.','reporting',
 ['Flows FIN-03 to FIN-17. Every figure is worked out a second time from the journal items. Reports are my own records.'],
 [
 ('Trial Balance 2026-12-01 to 2026-12-31, all journals.','Accounting Reports > Trial Balance > + New','Ready within a minute. Total Debit = Total Credit = the posted items of December. Total End Balance 0.00. Five accounts picked at random agree with their items.',A),
 ('Profit and Loss for December, Journals: my five TEST UAT FIN journals.','Accounting Reports > Profit and Loss','Revenue, costs and Net Profit equal the sum of my own documents of FIN-03 to FIN-17, line by line. The insurance of FIN-11 is not in it.',N),
 ('The same with Compare With Previous Period, 1 period, all journals.','Profit and Loss','A column for 1 to 30 November equal to a report of its own for that month, and the change between the two.',N),
 ('Balance Sheet on 2026-12-31.','Accounting Reports > Balance Sheet','Assets = liabilities + equity to the sen. Current Year Earnings = Net Profit of 2026-01-01 to 2026-12-31.',N),
 ('General Ledger for the accounts 210900 and 210490.','Accounting Reports > General Ledger','Opening 0.00, every item with its date, number and running balance; the closing balance is the sum of the items up to 31 December.',N),
 ('Partner Ledger for December and Aged Receivable on 2026-12-31.','Accounting Reports','Lambat Bayar: 324.00 not due, -200.00 under 1-30 (the payment not used yet), 124.00 open. Kedai Aman still owes the invoice of FIN-05 that is paid on 2027-01-05. Every partner\'s total equals the open items; the sum equals the receivable accounts.',N),
 ('Aged Receivable on 2026-11-30, before S1 was paid.','Accounting Reports > Aged Receivable','S1 stands with 1,000.00 under 1-30 (25 days late), although it is paid today.',N),
 ('Aged Payable on 2026-12-31.','Accounting Reports > Aged Payable','The open bills by vendor and age equal the open items of the payable accounts.',N),
 ('Tick Include Draft Entries on the profit and loss of step 2 and press Compute.','Profit and Loss > Compute','639900 rises by the 60.00 of the draft of FIN-01 and by nothing else.',N),
 ('Trial Balance 2027-01-01 to 2027-01-31.','Trial Balance','Income and cost accounts start the new year at 0.00; the result of 2026 stands on 999999 Undistributed Profits/Losses. The payments of FIN-05 dated 2027-01-05 are in it. Balanced.',N),
 ('Try a period that ends before it starts. Print the trial balance (preview). Delete two of my reports.','Accounting Reports','Refused: "The end date cannot be before the start date." The print shows the same figures. The lines of a deleted report go with it.',R),
 ],
 ['Accounting Reports','Report Lines','Compute (button)','General Ledger, Partner Ledger, Receivables, Payables, Unreconciled (views of Journal Items)','Invoicing - Compute an accounting report (automation)','Invoicing - The earlier periods of a report (automation)','Invoicing - Compute a general ledger (automation)','Invoicing - A deleted report takes its lines (automation)'],
 'The reports are Odoo\'s paid edition (account_reports); checked against the double-entry rule and the account types of addons/account/models/account_account.py; fiscal year end 31 December (company)')

flow('FIN-19','The SST return and its closing entry','Tax accountant',
 'The SST-02 of the period agrees with the tax that was booked, box by box, and the tax moves to the account that is owed to Customs.','reporting',
 ['FIN-03 to FIN-12.'],
 [
 ('SST-02 for 2026-12-01 to 2026-12-31.','Accounting Reports > SST-02 > + New','Boxes 11a, 11b, 11c, 11d, 13a and 18a equal the journal items that carry those tax grids. 14 = 12 - 13, and 16 = 14 while no penalty is typed.',A),
 ('Find my own documents in the boxes.','Journal Items, by Tax Grids','8 % of FIN-03 and FIN-05 in 11c; the 5 % in 11a; the export of FIN-06 (4,183.50) in 18a; the credit notes of FIN-07 and the discount of FIN-05 (1.60) in 13a.',N),
 ('Look for the commission that came over the bank (FIN-12: 510.74 and 40.86 tax).','SST-02, Journal Items','In box 11c, base and tax, as in Odoo, where a reconciliation model with a tax books the tax with its grids.',X),
 ('Type 13c 10.00, 13A 5.00 and a penalty of 100.00, press Compute.','SST-02 > Compute','14 falls by 15.00 and 16 = 14 + 100.00.',N),
 ('Bill of Jurong Tools in ringgit: 1,000.00 with my purchase tax Imported service 8%. SST-02A for December.','Bills; Accounting Reports > SST-02A','Taxable 1,000.00 and tax 80.00 from my bill, plus what others booked.',N),
 ('SST-02 for 2026-12-24 only. Press Make Closing Entry, then press it again.','SST-02 > Make Closing Entry','A draft entry in Tax Returns: debit 470200, credit 440700 with the tax booked that day, balanced. The second press is refused: there is a closing entry for these days already.',A),
 ('Look at the report, then cancel the draft entry (it is never confirmed: it would move the whole company\'s tax).','SST-02; Journal Entries > Cancel','Report and dates are closed while the entry stands. The entry reads Cancelled and is in no total.',N),
 ],
 ['Accounting Reports (SST-02, SST-02A)','Taxes (tax grids)','Make Closing Entry (button)','Invoicing Sub - Work out a tax box of a report (automation)','Invoicing - Make the closing entry of a tax return (automation)'],
 'addons/l10n_my/data/account_tax_report_data.xml; l10n_my/data/template/account.tax-my.csv (grids); closing entry is Odoo\'s paid edition')

flow('FIN-20','What the finance pages say','Finance manager',
 'The figures on the dashboards are the figures of the records behind them.','reporting',
 ['FIN-03 to FIN-19. The records are read right before the page.'],
 [
 ('Compare the eight figures of the Accounting Dashboard with the records.','Accounting Dashboard','To collect and Late from customers = Amount Due in ringgit of the open customer invoices and receipts (late: due before today). To pay and Late to vendors the same for bills. Invoices and Bills to confirm = the drafts. In bank and cash = the bank and cash accounts. Transactions to reconcile = the list To Reconcile.',N),
 ('Compare Invoiced by month, Billed by month, Bank and cash accounts and To reconcile by journal for December.','Accounting Dashboard','Equal to the posted documents of the month, less credit notes; my journal shows its open transactions.',N),
 ('Look at Late invoices and Bills to pay.','Accounting Dashboard','The same records and totals as the lists Overdue and To Pay.',N),
 ('Press New Invoice or Bill, New Payment and the ten report buttons; close each form.','Accounting Dashboard','Each opens the right empty form, each report button with its own report chosen.',N),
 ('Read the page without a date and for December; look for Merlion Trading.','Invoice Analysis','Invoiced and Bought equal the lines of the posted documents in ringgit, credit notes taken off. Merlion Trading: RM 4,183.50 in December.',N),
 ('Read the page without a date and for December; look for 210900.','Cash Flow','In, out and the difference equal the items of the bank and cash accounts.',N),
 ],
 ['Accounting Dashboard','Invoice Analysis','Cash Flow'],
 'No Odoo source for the pages (addons/account/models/account_journal_dashboard.py is the nearest); compared with the records')

flow('FIN-21','A closed month stays closed (read only)','Chief accountant',
 'After a month is locked nobody books into it: new documents move to the open month and posted ones cannot be changed.','exception',
 ['Nothing is set on the company: all five lock dates are empty and stay empty. The checks are the live workflow code, run outside the app with a lock of 2026-11-30.'],
 [
 ('Read the five lock dates and their descriptions.','Companies','Global, Tax Return, Sales, Purchase and Hard Lock Date are all empty.',N),
 ('Confirm a customer invoice dated 2026-11-28 with a Global Lock Date of 2026-11-30.','Code of Confirm one document','Not refused: it is booked on the first open day Odoo gives, 2026-12-24 (the day of confirming).',A),
 ('The same for a bill, and for a payment.','The same code','Booked on 2026-12-24.',A),
 ('Reset to draft or cancel an entry of 2026-11-28.','Code of Reset one document, Cancel one document','Refused: "You cannot add/modify entries prior to and inclusive of: Global Lock Date (30/11/2026)."',R),
 ('Only a Tax Return Lock Date: one invoice with tax, one without.','The same code','With tax the date moves; without tax it stays 2026-11-28.',A),
 ('Only a Sales, then only a Purchase Lock Date.','The same code','Each holds its own kind of journal only.',A),
 ('A draft dated under the lock.','The same code','A notice: the date is set prior to the Global Lock Date (30/11/2026), it will be accounted on 24/12/2026.',A),
 ('A Hard Lock Date that is taken back or moved earlier.','The same code','Refused: it cannot be removed, and a new one must be later.',R),
 ],
 ['Lock dates (Companies, read only)','Confirm one document, Reset one document, Cancel one document (code)'],
 'addons/account/models/account_move.py:5761-5765, :6778-6810; company.py:576-609; OWNER-DECISIONS.md (Hard Lock Date stays empty); BUSINESS-RULES.md N28, N29; tested in the browser on 21 Dec (F17)')

flow('FIN-22','Is an e-invoice ready to go? (nothing is sent)','Invoicing clerk',
 'What LHDN would refuse is found before sending, and a document that LHDN holds is protected.','exception',
 ['FIN-03 (a posted invoice).','Nothing is sent and LHDN is not asked anything. The check of Send To MyInvois is run outside the app with the live code and the values of my own invoice.'],
 [
 ('Compare the state of every e-invoice with its invoice.','MyInvois Documents; Invoices','Each invoice shows the MyInvois State of its latest e-invoice. 34 Valid and 5 Cancelled at the start of the test.',N),
 ('Look which buttons a draft, a receipt, a journal entry, my posted invoice and a Valid one offer.','Invoices','Send To MyInvois only on posted invoices, bills and credit notes that LHDN does not hold. A Valid one has no Reset to Draft and offers Request Cancel.',N),
 ('Run the check for my invoice to Kedai Aman, who has no TIN, no ID number, no address and no phone.','Code of Send To MyInvois','Not built. The list names what is missing: phone, identification, state, city, street, TIN, and the classification code of each line.',R),
 ('Complete the customer (TIN, BRN, address, phone) and the classification of the product, and run the check again.','Contacts, Products; code','No message; the e-invoice would be built with type 01 and total 1,138.35.',N),
 ('Look at the lists of what is missing before and after.','MyInvois Setup; Contacts > MyInvois: details missing','Kedai Aman and Advice stand in the lists first and leave them once complete.',N),
 ('Run the check with an exempt tax without a reason, and with code 004 for a named customer.','Code of Send To MyInvois','Refused with Odoo\'s words: a Tax Exemption Reason is needed; 004 is for the general public only.',R),
 ('Send To MyInvois, Submit, Update Status, Request Cancel, Cancel Submission, Consolidate Invoices.','Not pressed','Skipped: would send a message out.',N),
 ],
 ['MyInvois Documents','MyInvois Setup','Send To MyInvois (check only)','MyInvois Documents: the invoice follows (automation)'],
 'addons/l10n_my_edi/models/account_edi_xml_ubl_my.py:555-697; TEST-RUN-2026-12.md F14, F15 (sent and cancelled on Pre-Production, 20-21 Dec)')

not_covered=[
 dict(item='Sending to LHDN: Send To MyInvois, Submit To MyInvois, Update MyInvois Status, Update Submission Status, Request Cancel, Cancel Submission, Consolidate Invoices, MyInvois: Document Synchronization, Validate on a contact',why='Would send to LHDN or ask it something. The checks before sending are in FIN-22; the sending itself was tested on Pre-Production on 20-21 December (F15).'),
 dict(item='Sending emails: Send, Send Receipt, Send Statement, Send Reminder, Nightly payment reminders',why='Would send a message out. The first three questions are opened and closed. Send Reminder: the live workflow makes the reminder and sends nothing when the customer has no email address, as mine have none. It could be pressed safely in FIN-15 if the test lead allows it.'),
 dict(item='Generate a Payment Link, Switch off the payment link once paid, Book a Stripe payment',why='Makes a real payment page at Stripe, outside the app; the booking waits for a message from Stripe.'),
 dict(item='Purchase Matching, Unmatch, Add to Purchase Order, and the counting of billed quantities',why='Belong to purchase (PUR-10).'),
 dict(item='Create Landed Costs, Generate Entries, Inventory Valuation, Valuation Adjustments, cost of goods sold (perpetual), the nightly stock closing',why='Stock valuation belongs to wms.'),
 dict(item='Setting a lock date for real',why='No company setting may change, and a Hard Lock Date can never be taken back. FIN-21 runs the live code instead.'),
 dict(item='Opening balances (Opening Debit and Credit on an account)',why='They rewrite the company\'s one opening entry MISC/2025/00001, which is not mine. Tested on 21 December (F17).'),
 dict(item='Recurring invoices and entries (Auto-post monthly, quarterly, yearly)',why='Hidden on purpose: DECISIONS.md, close-out decision 16.'),
 dict(item='Taxes that are a fixed amount, a formula or a group (Tourism Tax, 25 Per Card, per litre), cash basis taxes',why='Only percentage taxes can be in use, by decision (13-taxes.md); FIN-02 proves the refusal. Cash basis is off for the company.'),
 dict(item='Credit limit warning on an invoice',why='The company\'s Sales Credit Limit is off and Companies may not be changed.'),
 dict(item='Switching a currency on, typing a rate, Invoicing - A currency put in use takes its exchange rate',why='Currencies and rates may not be touched. FIN-06 reads the evening\'s rates.'),
 dict(item='Exchange gains not yet realised at month end, fixed assets and depreciation, deferred income by schedule, budgets, payment files for the bank, printed cheques, customer portal',why='Odoo\'s paid edition; not promised by EMS. There is no batch payment document: Register Payments (FIN-09) stands in its place.'),
 dict(item='Expense payments, till closing entries, down payments, hours on invoices',why='Belong to hr, pos, sales and project.'),
 dict(item='Who may do what (the four accounting roles)',why='Belongs to master; Select Role is not allowed.'),
 dict(item='Import of invoices from Excel; documents with more than 100 lines; more than 100 documents in one press',why='Importing is not allowed here, and it would fill the live app with test lines. The app allows 200 lines on a document (Odoo has no limit).'),
]
out={'module':'finance','flows':flows,'not_covered':not_covered}
json.dump(out,open('/tmp/claude-0/s/904649822862/scratchpad/uat/flows/finance.json','w'),ensure_ascii=False,indent=1)
print(len(flows),'flows',sum(len(f['steps']) for f in flows),'steps')
for f in flows: print(f['id'],'|',f['name'],'|',len(f['steps']),'|',f['kind'])
