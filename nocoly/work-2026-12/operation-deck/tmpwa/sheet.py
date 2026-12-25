# sheet.py out.jpg w cols img... : a contact sheet
import sys
from PIL import Image
out,w,cols=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(p) for p in sys.argv[4:]]
tw=w//cols; t=[i.resize((tw,int(i.height*tw/i.width)),Image.LANCZOS) for i in ims]; h=max(i.height for i in t); rows=(len(t)+cols-1)//cols
s=Image.new('RGB',(w,h*rows),'#888')
for k,i in enumerate(t): s.paste(i,((k%cols)*tw,(k//cols)*h))
s.save(out,quality=82)
