"""read-only: the newest notices of EMS that arrived.   python3 fixes/work/salesr_inbox.py ['word'] [n]"""
import sys, re
from hap_cli.core.session import Session
from hap_cli.core import chat
s = Session.load('nocoly'); w = sys.argv[1] if len(sys.argv) > 1 else ''; n = int(sys.argv[2]) if len(sys.argv) > 2 else 6; k = 0
for p in range(1, 4):
    for x in chat.get_inbox_messages(s, '44', p, 100).get('list') or []:
        if (x.get('app') or {}).get('id') != '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9': continue
        t = re.sub(r'\s+', ' ', str(x.get('message') or ''))
        if w.lower() in t.lower():
            print(x['createTime'], t[:400]); k += 1
            if k >= n: sys.exit()
