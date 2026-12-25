import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6b2b411df628c04aa336eb31','PRJ-B16','sales')
old="  output = { go: make.length && text(input.token) === text(input.latest) ? '1' : '0', many: projects > 1 ? '1' : '0', list: make };\n"
new="  make = first.concat(make);                             // those that make a project go before those that need one (25 Dec 2026)\n"+old
def ch(d):
  c=d['code']; assert c.count(old)==1 and c.count("    make.push({ line: line });\n    if (w !== 'task') projects += 1;\n")==1 and c.count("make = [], projects = 0;")==1
  c=c.replace("make = [], projects = 0;","make = [], first = [], projects = 0;")
  c=c.replace("    make.push({ line: line });\n    if (w !== 'task') projects += 1;\n","    (w === 'task' ? make : first).push({ line: line });\n    if (w !== 'task') projects += 1;\n").replace(old,new); d['code']=c
try:
  f.set('Which lines make something?',ch); print(f.publish(['Which lines make something?'],'lines that make a project go first'))
except BaseException as e:
  print('ERR',repr(e)); f.drop()
