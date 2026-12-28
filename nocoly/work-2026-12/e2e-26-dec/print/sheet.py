"""docx → pdf → one overview picture.   python3 sheet.py <folder with docx> <out.jpg> [id,id,…]"""
import json,subprocess,sys,os,glob
from PIL import Image,ImageDraw,ImageFont
src,out=sys.argv[1:3]; N={x[2]:(x[0],x[1]) for x in json.load(open('index.json'))}; ids=sys.argv[3].split(',') if len(sys.argv)>3 else [i for i in N if os.path.exists(f'{src}/{i}.docx')]
pdf=src.rstrip('/')+'pdf'; os.makedirs(pdf,exist_ok=True); todo=[f'{src}/{i}.docx' for i in ids if not os.path.exists(f'{pdf}/{i}.pdf') or os.path.getmtime(f'{pdf}/{i}.pdf')<os.path.getmtime(f'{src}/{i}.docx')]
if todo: subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',pdf,*todo],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,timeout=170)
W,H,n=430,608,int(os.environ.get('COLS','6')); im=Image.new('RGB',((W+8)*n,(H+30)*((len(ids)+n-1)//n)),(120,130,140)); d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
for k,i in enumerate(ids):
    x,y=(k%n)*(W+8),(k//n)*(H+30); d.text((x+4,y+6),f'{N[i][0]}: {N[i][1]}'[:48],fill='white',font=f); subprocess.run(['pdftoppm','-r','62','-f','1','-l','1','-png',f'{pdf}/{i}.pdf',f'/dev/shm/p_{i}'],stderr=subprocess.DEVNULL); g=glob.glob(f'/dev/shm/p_{i}*.png')
    if g: p=Image.open(g[0]).convert('RGB'); p.thumbnail((W,H)); im.paste(p,(x,y+28))
im.save(out,quality=72); print(im.size,len(ids),'converted',len(todo))
