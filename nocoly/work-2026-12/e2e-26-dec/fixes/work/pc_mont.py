import sys; from PIL import Image
o, *fs = sys.argv[1:]; im = [Image.open(f) for f in fs]; h = max(i.height for i in im); m = Image.new('RGB', (sum(i.width for i in im) + 8 * (len(im) - 1), h), 'red'); x = 0
for i in im: m.paste(i, (x, 0)); x += i.width + 8
m.save(o, quality=60); print(o, m.size)
