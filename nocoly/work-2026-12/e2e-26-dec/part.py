import re,sys
p=re.split(r'(?m)^// ═══ part (\d+)\n',open(f'tests/master/{sys.argv[1]}.js').read())
print(dict(zip(p[1::2],p[2::2]))[sys.argv[2]],end='')
