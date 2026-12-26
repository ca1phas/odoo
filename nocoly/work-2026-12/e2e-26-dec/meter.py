#!/usr/bin/env python3
"""Plan usage (5-hour and weekly) and the organisation's HAP workflow runs, logged to usage.jsonl.
   ./meter.py          a new reading        ./meter.py --last     the last one, no call        ./meter.py --watch 600   a reading every 600 s"""
import json, os, subprocess, sys, time
R=os.path.dirname(os.path.abspath(__file__)); F=f'{R}/usage.jsonl'
def plan():
    d=f'{R}/meter'; os.makedirs(d,exist_ok=True)
    p=subprocess.run(['claude','-p','Reply with: ok','--model','haiku','--output-format','stream-json','--verbose','--tools','','--system-prompt','Reply with ok.','--setting-sources','','--strict-mcp-config','--no-session-persistence'],cwd=d,stdin=subprocess.DEVNULL,capture_output=True,text=True,timeout=120)
    for l in p.stdout.splitlines():
        try: x=json.loads(l)
        except Exception: continue
        if x.get('type')=='rate_limit_event':
            w=x['rate_limit_info']['unifiedWindows']; return dict(h5=w['five_hour']['utilization'],h5_reset=w['five_hour']['resetsAt'],wk=w['seven_day']['utilization'],wk_reset=w['seven_day']['resetsAt'],status=x['rate_limit_info']['status'])
    return dict(error=(p.stdout+p.stderr)[-300:])
def runs():
    from hap_cli.core.session import Session
    from hap_cli.core import workflow as W
    d=W.get_process_use_count(Session.load('nocoly'),'f887b7cc-6832-416c-8e7e-c730aec70a21'); d=d.get('data',d); return dict(runs=d['useExecCount'],runs_limit=d['limitExecCount'])
def read():
    o=dict(t=int(time.time()))
    for f in (plan,runs):
        try: o.update(f())
        except Exception as e: o.setdefault('error','') ; o['error']+=f' {f.__name__}: {e!r}'[:200]
    open(F,'a').write(json.dumps(o)+'\n'); return o
def last():
    try: return json.loads(open(F).read().strip().splitlines()[-1])
    except Exception: return None
def my(t): return time.strftime('%a %d %b %H:%M',time.gmtime(t+8*3600))
def say(o):
    if 'h5' not in o: return json.dumps(o)
    return f"{my(o['t'])} | 5-hour {o['h5']:.0%} (resets {my(o['h5_reset'])}) | weekly {o['wk']:.0%} (resets {my(o['wk_reset'])}) | HAP runs {o.get('runs',0):,} of {o.get('runs_limit',0):,}{' | '+o['error'] if o.get('error') else ''}"
def guard(every=480):
    """one reading every 8 minutes, whoever comes first; writes or removes the file STOP. Returns the reason to stop, or ''"""
    import fcntl
    o=last(); f=f'{R}/STOP'
    with open(f'{R}/meter.lock','w') as l:
        try: fcntl.flock(l,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except OSError: return open(f).read().strip() if os.path.exists(f) else ''
        if not o or time.time()-o['t']>every: o=read()
        why=''; H=json.load(open(f'{R}/limits.json'))
        if o.get('h5',0)>=H['h5'] and time.time()<o['h5_reset']: why=f"the 5-hour allowance of the plan is nearly used ({o['h5']:.0%}); it starts again at {my(o['h5_reset'])}."
        if o.get('wk',0)>=H['wk'] and time.time()<o['wk_reset']: why=f"the weekly allowance of the plan is nearly used ({o['wk']:.0%}); it starts again at {my(o['wk_reset'])}."
        if o.get('runs',0)>=H['runs']: why=f"the company's workflow runs of the month are nearly used ({o['runs']:,} of {o['runs_limit']:,}); they serve every app of the company."
        if why: open(f,'w').write(why)
        elif os.path.exists(f) and not open(f).read().startswith('HOLD'): os.remove(f)
    return open(f).read().strip() if os.path.exists(f) else ''
if __name__=='__main__':
    if '--last' in sys.argv: print(say(last() or {}))
    elif '--watch' in sys.argv:
        gap=int(sys.argv[sys.argv.index('--watch')+1])
        while True:
            print(say(read()),flush=True); time.sleep(gap)
    else: print(say(read()))
