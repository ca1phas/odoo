from fixlib import *
log_fix('finance','FINB-G1','done',
"Make Closing Entry on a tax return now makes its draft in the journal Tax Returns (Sequence Prefix TAX), no longer in Miscellaneous Operations.",
"税务申报表上的 Make Closing Entry 现在把结转分录草稿放入 Tax Returns 日记账（编号前缀 TAX），不再放入 Miscellaneous Operations。",
objects=['workflow Invoicing - Make the closing entry of a tax return 6b2bac23fde3866cd84e16de, steps The journal it goes in and What the closing entry is (one message)'],
undo="undo('6b2bac23fde3866cd84e16de','6b2bac66f628c04aa3837975')",
test='Make Closing Entry on my SST-02 of 2026-12-25; read the draft and its items; cancelled it.',
seen='Draft in the journal Tax Returns, debit 2,877.32 = credit 2,877.32. No failed run.',
left='The journal is found by its Sequence Prefix TAX: when that prefix is changed or the journal is archived, the button refuses; that refusal was not tried. Closing entries made before stay where they are.',
records=['Accounting Reports SST-02 of 2026-12-25 (84b14a56)','closing entry 99693370, cancelled'])
