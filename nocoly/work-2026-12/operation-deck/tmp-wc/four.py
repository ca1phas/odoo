# python3 four.py <out> <folder> n1 n2 n3 n4 : four pictures, two by two, each at 62 %
import sys
from PIL import Image
out,d=sys.argv[1:3]; a=[Image.open(f'{d}/{n}.jpg') for n in sys.argv[3:]]; W,H=960,600; a=[i.resize((W,int(i.height*W/i.width))) for i in a]; rows=(len(a)+1)//2; h=max(i.height for i in a)
o=Image.new('RGB',(W*2+8,(h+8)*rows),(255,0,0))
for n,i in enumerate(a): o.paste(i,((n%2)*(W+8),(n//2)*(h+8)))
o.save(out,quality=85)
