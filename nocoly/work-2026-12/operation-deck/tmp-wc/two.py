# python3 two.py <folder> <name1> <name2> [out]  : two pictures under one another
import sys
from PIL import Image
d=sys.argv[1]; a=[Image.open(f'{d}/{n}.jpg') for n in sys.argv[2:4]]; w=max(i.width for i in a); o=Image.new('RGB',(w,sum(i.height for i in a)+8),(255,0,0)); y=0
for i in a: o.paste(i,(0,y)); y+=i.height+8
o.save(sys.argv[4] if len(sys.argv)>4 else '/tmp/claude-0/s/904649822862/scratchpad/deck/tmp-wc/two.jpg',quality=80)
