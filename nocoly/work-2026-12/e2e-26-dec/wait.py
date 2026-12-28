#!/usr/bin/env python3
"""Waits without cost until a repeat has something to say.   ./wait.py <tag> [round, e.g. 4.1] [minutes, at most 100]
Start it as a BACKGROUND command of your tool and end your turn: you are woken when it ends. It ends when the repeat has ended, or when a flow
of it has ended with a wrong step (the repeat itself goes on), and prints one line for every flow that ended meanwhile."""
import sys,time,json,glob,os,re,subprocess
R=os.path.dirname(os.path.abspath(__file__)); tag=sys.argv[1]; rnd=sys.argv[2] if len(sys.argv)>2 else '4.1'; E=time.time()+60*min(100,int(sys.argv[3]) if len(sys.argv)>3 else 100)
k=re.sub(r'\d*[a-z]?$','',tag); D=f'{R}/rounds/{rnd}'; F={f['id']:len(f['steps']) for f in json.load(open(f'{R}/flows/{k}.json'))['flows']}
def rows():
    G={}
    for l in open(f'{D}/{k}.jsonl') if os.path.exists(f'{D}/{k}.jsonl') else []:
        try: x=json.loads(l)
        except Exception: continue
        if x['tag']==tag: G.setdefault((x['flow'],x['run']),{})[x['no']]=x
    return G
def alive(): return any(f'again.py {tag} ' in p for p in subprocess.run(['pgrep','-af','again.py'],capture_output=True,text=True).stdout.splitlines() if 'bash -c' not in p)
def done(G,live):
    last=max(G,key=lambda q:max(x['at'] for x in G[q].values())) if G else None
    return {q for q in G if q!=last or not live or len(G[q])>=F.get(q[0],99)}
old=done(rows(),alive()); why='the time is over'
while time.time()<E:
    time.sleep(20); live=alive(); G=rows(); new=done(G,live)-old
    if any(x['result']!='pass' for q in new for x in G[q].values()): why='a flow has a wrong step'; break
    if not live: why='the repeat has ended'; break
G=rows(); new=done(G,alive())-old; print(why,'|',tag,rnd)
for q in sorted(new,key=lambda q:min(x['at'] for x in G[q].values())):
    b=[f"{no} {x['result']}: "+re.sub(r'\x1b\[\d+m','',(str(x.get('note') or '') or '; '.join(p for p in str(x.get('seen')).split('; ') if 'wanted' in p)))[:200] for no,x in sorted(G[q].items()) if x['result']!='pass']
    print(q[0],'run',q[1],f'{len(G[q])} steps','right' if not b else 'WRONG '+' || '.join(b[:3]))
