import sys; sys.argv=['x','none']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.py').read().split("tot=0")[0])
ID={n:k for k,n in W.items()}; ln,lots=every(ID['Stock Move Lines']),every(ID['Lots & Serial Numbers']); H='6b2deeaa60452c88e55a237a'; O='6b2d190e3c113f177063c2a2'; bad=[]
for x in ln.values():
    l=sids(x.get('6ac327555e337edf2bf1bfaa'))
    if l and l[0] in lots and abs(num(x.get(H))-num(lots[l[0]].get(O)))>.005: bad.append((x['rowid'][:8],x.get(H),lots[l[0]].get(O),x['ctime'][5:16]))
print(len(ln),'lines;',len(bad),'helpers not as the lot says',bad[:5])
