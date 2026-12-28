"""the live code of the till, exact copy with date; prints how it differs from the repository's copy"""
import sys, difflib
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('POS Terminals','E2E-POS-B1','posx'); c=w.c('Terminal Cashier Screen'); js=(c.get('advancedSetting') or {}).get('custom_js') or ''
p=f"{FIX}/backup/till.{c['controlId']}.custom_js.2026-12-26-{now():%H%M%S}.jsx"
open(p,'w',encoding='utf-8',newline='').write(js); json.dump(c,open(p.replace('.jsx','.control.json'),'w'),ensure_ascii=False)
say(os.path.basename(p),len(js),'chars; worksheet', w.id, 'field', c['controlId'], 'version',w.version)
old=open('/home/user/odoo/nocoly/screens/pos-terminals.terminal-cashier-screen.jsx',encoding='utf-8',newline='').read()
say('same as repository' if old==js else 'DIFFERS from repository')
if old!=js:
    for l in list(difflib.unified_diff(old.split('\n'),js.split('\n'),lineterm='',n=0))[:60]: say(l[:200])
say({k:(v if len(str(v))<120 else len(str(v))) for k,v in (c.get('advancedSetting') or {}).items()})
