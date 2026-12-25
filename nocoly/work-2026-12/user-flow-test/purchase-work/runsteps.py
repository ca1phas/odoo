#!/usr/bin/env python3
"""runsteps.py <run id>: the steps of one run (read-only)"""
import sys, hap_cli.core.instance as I
from hap_cli.core.session import Session
s=Session.load('nocoly')
for x in sys.argv[1:]:
    r=I.get_history_detail(s,x); print(x, ' > '.join(f"{w['flowNode']['name']}[{w['status']}]" for w in r['works']))
