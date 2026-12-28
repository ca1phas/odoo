#!/usr/bin/env python3
"""One half of a night flow by machine (steady/play.py).   night/half.py <tag> evening|morning <FLOW> … [--round 5]
evening: part 1 of the script as a new run · morning: part 2 with the records of that run, on the day after it (on any other day its steps are blocked by themselves)."""
import os,sys
sys.path.insert(0,os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'steady')); import play as P
a=sys.argv[1:]; rnd='5'
if '--round' in a: i=a.index('--round'); rnd=a[i+1]; del a[i:i+2]
if len(a)<3 or a[1] not in('evening','morning'): sys.exit(__doc__)
tag,half,flows=a[0],a[1],a[2:]; seat=P.place(); bad=[f for f in flows if not P.play(tag,f,rnd,'1' if half=='evening' else '2',same=half=='morning')]
P.close(tag); P.say(f'{half} half ended: {len(flows)-len(bad)} of {len(flows)} flows right',' '.join(bad)); sys.exit(len(bad))
