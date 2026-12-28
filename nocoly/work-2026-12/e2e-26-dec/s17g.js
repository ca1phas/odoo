{ const r = await press(49, 74); S.o2 = r.out; log('49-73 wrong: ' + JSON.stringify(r.out.filter(x => !x.fine || x.t !== x.n))); }
