"""E2E-PRJ-B5: what of an order line is not on a confirmed invoice yet, in ringgit (hidden), so that a project can add up its own lines"""
from projectr_lib import *
w=Sheet('Order Lines','E2E-PRJ-B5','projectr')
NAME='Amount to Invoice (MYR)'
have=[c for c in w.controls if c['controlName']==NAME]
if have: say('there already',have[0]['controlId'])
else:
    t=copy.deepcopy(w.c('Subtotal (MYR)'))
    keep={k:t[k] for k in ('type','dot','unit','enumDefault','enumDefault2','required','unique','size','fieldPermission','controlPermissions','advancedSetting','attribute','hint','row','col','sectionId') if k in t}
    f=dict(keep,controlName=NAME,alias='x_sales__to_invoice_myr',desc='What of the line is not on a confirmed invoice yet, in ringgit.',dataSource='$6b2ad206bb0a1fd6d9c22e72$*($6b2ad6eaee32e0febcf0875e$+1-cMIN(1,$6b2ad6eaee32e0febcf0875e$*1000000))')
    say(json.dumps(f,ensure_ascii=False)[:700])
    say(w.add([f],'new hidden field: what of the line is not on a confirmed invoice yet, in ringgit'))
