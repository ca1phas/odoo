#!/usr/bin/env python3
"""fixes.json from the logs of the repairs: {id:{state,s,what,zh,left,at,check,by}}.
   s (for the page): done | partly | colleague | no | open.   state (for the document): plain words."""
import json, sys
from pathlib import Path
H = Path(__file__).resolve().parent; U = H.parent / 'uat'; sys.path.insert(0, str(U)); import os; os.chdir(U); import todo as t
T = t.T; out = {}
zh = json.load(open(H / 'left_zh.json', encoding='utf-8')) if (H / 'left_zh.json').exists() else {}
for lane, d in t.L.items():
    for k in ('bugs', 'gaps'):
        for i in d.get(k, []):
            s, v, st = t.S.get(i), t.V.get(i), t.st(i); bug = k == 'bugs'
            if not s: out[i] = dict(s='open', state='open', what='', zh='', left='', at='', check=''); continue
            at = s['at'][:11].replace('12-25', '25 Dec').replace('12-26', '26 Dec'); ok = v and v['ok'] and v['at'] >= s['at']
            verb = 'repaired' if bug else 'built'
            if st.startswith('BACK'): a, w = 'open', f'{verb}, but it came back from the second test'
            elif s['state'] == 'done': a, w = 'done', f'{verb} {at}'
            elif s['state'] == 'partly': a, w = 'partly', f'{verb} in part {at}'
            elif s['state'] == 'already_fixed': a, w = 'colleague', 'already done when its turn came'
            elif s['state'] in ('not_possible', 'not_a_fault'): a, w = 'no', {'not_possible': 'not possible on the platform', 'not_a_fault': 'not a fault'}[s['state']]
            else: a, w = 'open', 'waiting'
            out[i] = dict(s=a, state=w + (', tested again by a second tester' if ok and a in ('done', 'partly', 'colleague') else ''), what=s['what'], zh=s.get('zh') or '', left=s.get('left') or '', leftzh=zh.get(i, ''), at=at, check='ok' if ok else 'back' if st.startswith('BACK') else '')
# what Li Wei tested once more, from the list on GitHub
import re
for i, m in re.findall(r'^\| ([A-Z]+-[BG]\d+) \|.*?(Tested once more by Li Wei[^|]*)\|$', open('/home/user/odoo/nocoly/USER-FLOW-TEST-2026-12.md', encoding='utf-8').read(), re.M):
    w = re.search(r'25 Dec (\d\d:\d\d)', m); out[i]['liwei'] = f"Li Wei 25 日{' ' + w[1] + ' ' if w else ''}又测了一次：" + ('没有再出现' if 'did not come back' in m else '货有补订' if 'goods are ordered' in m else '有效') + '。'
out['WMSB-B5']['zh'] += ' 21:22 起，通知直接写规则编号（例如 REO/00151），「取消归档」被拒绝的原因也会送到画面上。'
json.dump(out, open(H / 'fixes.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
import collections; print(len(out), dict(collections.Counter(o['s'] for o in out.values())), 'checked again', sum(o['check'] == 'ok' for o in out.values()))
print('without a Chinese text:', [i for i, o in out.items() if o['s'] not in ('open',) and not o['zh']][:20]); L = [o['left'] for o in out.values() if o['left']]; print('with something left:', len(L), 'characters', sum(map(len, L)))
