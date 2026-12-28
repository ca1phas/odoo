import sys,re
f,n=sys.argv[1],int(sys.argv[2]); s=open(f).read().split('// ═══ part ')[n]; sys.stdout.write(s.split('\n',1)[1])
