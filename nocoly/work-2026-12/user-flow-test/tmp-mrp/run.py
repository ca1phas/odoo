#!/usr/bin/env python3
"""run.py <run id>: steps of one workflow run with result (read-only)"""
import sys,json
from hap_cli.core.session import Session
from hap_cli.core.instance import get_instance
s=Session.load('nocoly'); d=get_instance(s,sys.argv[1]); d=d.get('data',d)
print([k for k in d][:20])
for w in d.get('works',[]): 
    n=w.get('flowNode',{}); print(n.get('name'),'|',w.get('status'),'|',str(w.get('cause') or w.get('log') or '')[:120],'|',[k for k in w][:0])
