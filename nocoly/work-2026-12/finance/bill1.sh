#!/bin/bash
# bill1.sh key vendor ref amount : makes and confirms a vendor bill, one line, no tax
cd /tmp/claude-0/s/904649822862/scratchpad/uat; ./fe <<JS
const r=await F.bill('$1',{'Customer / Vendor':'$2','Customer Reference':'$3'},[{'Label':'Services $3','Account':'639900','Quantity':1,'Unit Price':$4}]); if(!r.ok) log(r); else { await sleep(5000); const c=await F.confirm(r.id,'Bills'); log(c.Number,c.posted,c['Why it was not confirmed'],(await F.doc(r.id)).Total); }
JS
