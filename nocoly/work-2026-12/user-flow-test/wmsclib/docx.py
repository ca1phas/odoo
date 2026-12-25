import zipfile,re,sys
for f in sys.argv[1:]:
    try: z=zipfile.ZipFile(f)
    except Exception as e: print(f.split('/')[-1],'not a docx:',open(f,'rb').read(150)); continue
    x=z.read('word/document.xml').decode()
    t=re.sub(r'</w:tc>',' ¦ ',re.sub(r'</w:tr>','\n',re.sub(r'</w:p>',' / ',x))); t=re.sub(r'<[^>]+>','',t)
    print(f.split('/')[-1], 'images',len([n for n in z.namelist() if 'media' in n])); print(re.sub(r'( / )+',' / ',t)[:900])
