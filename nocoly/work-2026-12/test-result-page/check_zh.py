"""One-off check: ids, numbers and code references of the English text that the Chinese text does not hold."""
import re, sys
sys.argv=['x']
import build_report as b
D=b.load(); zh=b.Chinese(); n=0
tok=re.compile(r"[A-Z]+[A-Za-z]*/[A-Z0-9/]+\d+|[\w/]+\.(?:py|md|xml|js)(?::\d+)?|\b[0-9a-f]{24}\b|[A-Z]{2,}\w*-[A-Z]?\d+|\bS00\d+\b|\d[\d,]*\.\d+|\d+")
words={'one':1}
for m,i,k,en in b.texts(D):
    z=zh.get(i,k,en)
    if z is None: continue
    miss=[t for t in dict.fromkeys(tok.findall(en)) if t not in z]
    # quotes in the English that are messages or names
    if miss: n+=1; print(f"{i}.{k}: {miss}")
print(n)
