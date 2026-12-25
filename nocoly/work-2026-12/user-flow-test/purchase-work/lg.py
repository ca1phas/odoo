import sys; sys.path.insert(0,'.')
from fixlib import *
log_fix('purchase','WMSB-B5','partly',
'A second reordering rule for the same product and place is archived at once and its maker is told (built by Casimir today). Now Unarchive is refused too while another active rule exists for that product and place, with a notice to whoever pressed.',
'同一产品同一库位的第二条补货规则会立刻归档并通知建立者（Casimir 今天已做）；现在若已有另一条启用的规则，按 Unarchive 也不会启用，并会通知按的人。',
objects=['workflow Inventory - Unarchive: reordering rule 6b2bcf70f628c04aa3ab6b4d (new search, branch and notice)','workflow Inventory - A second reordering rule for the same product and place is archived 6b2da331e4b29d3f7d8fea03 (of Casimir, not changed)'],
undo="undo('6b2bcf70f628c04aa3ab6b4d','6b2bcf75becccd95cf8a9c55')",
test='Made REO/00154 beside REO/00151 (same product and shelf), then pressed Unarchive on it; unarchived REO/00151 while the other was archived',
seen='REO/00154 was archived within 15 s. Before my change Unarchive made two active rules; now it stays archived and the notice step runs. REO/00151 could be unarchived when no other was active. My first version of the branch ran both ways for two minutes (12:16 to 12:18), then replaced; only REO/00154 was touched.',
left='An existing rule whose Product or Location is changed to that of another rule is still accepted. Three doubled pairs of active rules from before are left: REO/00131 and 00138, 00133 and 00137, 00135 and 00136.',
records=['REO/00151','REO/00154'])
