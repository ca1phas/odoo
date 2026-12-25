#!/usr/bin/env python3
"""Copies the scripts and notes made since the last upload into nocoly/work-2026-12, and names what may not go there.   python3 copy_new.py [write]"""
import os, re, sys, shutil
S = '/tmp/claude-0/s/904649822862/scratchpad/'; W = '/home/user/odoo/nocoly/work-2026-12/'; SINCE = 1798207800   # 25 Dec 2026, 22:10 app time
MAP = {'uat': 'user-flow-test', 'dates': 'dates', 'buttons': 'buttons', 'report': 'test-result-page', 'pr2': 'github', 'deck': 'operation-deck'}; SKIP = {'node_modules', 'plugin', 'site', 'clone', '__pycache__', 'backup', 'shots', 'run', 'page', 'fixes', 'results', 'verdicts', 'site_before_2220', 'site_before_states', 'snap'}
BAD = re.compile(r'[\w.+-]+@(?!nocoly|anthropic|example|sender)[\w-]+\.[a-z]{2,}|\+60[\d -]{8,}|sharepoint\.com|1drv\.ms|(?:api|secret|access)[_-]?key["\': =]+[A-Za-z0-9]{16,}|(?-i:C\d{11})|\b(?:19|20)\d{10}\b', re.I); n = 0; left = []
for a, b in MAP.items():
    for d, ds, fs in os.walk(S + a):
        ds[:] = [x for x in ds if x not in SKIP]
        for f in fs:
            p = os.path.join(d, f)
            if not f.endswith(('.py', '.js', '.sh', '.md', '.jsx')) or os.path.getmtime(p) < SINCE or os.path.getsize(p) > 200000 or re.match(r'(common|globals|worksheet|index|live|pos_live|runtime|deck_live|own2|loadfile)[._]', f): continue
            t = open(p, encoding='utf-8', errors='replace').read(); hit = BAD.findall(t.replace('904649822862', ''))
            if hit: left.append((p[len(S):], hit[:2])); continue
            q = W + b + '/' + os.path.relpath(p, S + a); n += 1
            if len(sys.argv) > 1: os.makedirs(os.path.dirname(q), exist_ok=True); shutil.copyfile(p, q)
print(n, 'files', 'copied' if len(sys.argv) > 1 else 'to copy'); print('left out:', left)
