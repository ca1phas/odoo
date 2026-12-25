#!/usr/bin/env python3
"""./count.py   what is done: bugs and features, checked by the second tester or not"""
import collections, todo as t
B, G = collections.Counter(), collections.Counter()
for l, d in t.L.items():
    for k in ('bugs', 'gaps'):
        for i in d.get(k, []): (B if k == 'bugs' else G)[t.st(i).split(':')[0]] += 1
print('bugs', sum(B.values()), dict(B)); print('features', sum(G.values()), dict(G))
ok = sum(1 for v in t.V.values() if v['ok']); print('second tester: seen', len(t.V), 'hold', ok, 'came back', [i for i in t.V if t.st(i).startswith('BACK')])
