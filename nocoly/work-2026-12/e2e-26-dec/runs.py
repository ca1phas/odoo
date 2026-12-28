#!/usr/bin/env python3
"""./runs.py   how many of the organisation's workflow runs of this month are used (all apps together), and how fast.
   Every reading older than 100 s is renewed; guard() is called by ./e before each browser step."""
import json, os, sys, time
R = os.path.dirname(os.path.abspath(__file__)); F = f'{R}/runs.jsonl'; STOP = int(open(f'{R}/runs_stop.txt').read()) if os.path.exists(f'{R}/runs_stop.txt') else 990000
def last(n=1):
    try: return [json.loads(l) for l in open(F, encoding='utf-8')][-n:]
    except FileNotFoundError: return []
def read(max_age=100):
    l = last()
    if l and time.time() - l[0]['t'] < max_age: return l[0]
    from hap_cli.core.session import Session
    from hap_cli.core import workflow as W
    s = Session.load('nocoly'); d = W.get_process_use_count(s, open(f'{R}/../org.id').read().strip()); d = d.get('data', d)
    o = {'t': int(time.time()), 'used': d['useExecCount'], 'limit': d['limitExecCount']}
    with open(F, 'a', encoding='utf-8') as h: h.write(json.dumps(o) + '\n')
    return o
NOTE = "NOTE (supervision, 25 Dec 16:25): the company has a fixed number of workflow runs a month for all apps, and December is nearly used up. Travis knows it and wants the work to go on; he adds more when they are used up. Still test with the fewest records that prove the point and reuse your TEST UAT records. If ./e says STOP, do what it says."
def guard(tag=''):
    if tag in ('gb', 'gc'): return          # the page builders only read
    m = f'{R}/lib/told2-{tag}'
    if tag and not os.path.exists(m): open(m, 'w').close(); print(NOTE)
    try: o = read()
    except Exception as e: print('(the count of workflow runs could not be read: ' + str(e)[:80] + ')'); return
    if o['used'] >= max(STOP, o['limit'] - 10000):
        print(f"STOP (supervision): the organisation has used {o['used']:,} of its {o['limit']:,} workflow runs of December. When they are used up, no workflow starts in any app of the company, so testing pauses here until Travis has added more. Do not go on another way (no records through the API either). Log what is done and proved, release your locks, close your browser (./e --quit <tag>) and end your turn; what is not done stays open.")
        sys.exit(3)
if __name__ == '__main__':
    o = read(0); h = last(400); print(f"{o['used']:,} of {o['limit']:,} used, {o['limit'] - o['used']:,} left; testing stops at {max(STOP, o['limit'] - 10000):,}")
    for m in (10, 30, 60, 180):
        b = [x for x in h if o['t'] - x['t'] >= m * 60 * .8]
        if b: p = b[-1]; print(f"  last {(o['t'] - p['t']) / 60:.0f} min: {(o['used'] - p['used']) * 3600 / max(1, o['t'] - p['t']):,.0f} an hour")
