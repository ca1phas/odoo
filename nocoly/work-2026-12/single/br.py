import re,sys
for l in open(sys.argv[1]):
    l=l.rstrip('\n')
    if re.match(r' *(-|===)',l): print(l[:140])
    else: print(re.sub(r'"(nodeName|actionId|filedValue|controlName|entityName|appId|roleName|nodeTypeId|alias|type|nodeId)": ("[^"]*"|\d+),? ?','',l)[:int(sys.argv[2])])
