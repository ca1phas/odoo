exec(open('w2_t.py').read().split("tst('2026-12-25 05:00'); tst(m)")[0])
c=code.replace("output={mto","output={info:JSON.stringify([typeof first,ak,ap,aq,mk,mp,md,mq,mf,mt,mr,pool,M,first,rest]),items:'',go:''};var zz={mto").replace('setTimeout(r,8000)','setTimeout(r,8)')
for k in range(5): tst('2026-12-25 05:00',c=c)
