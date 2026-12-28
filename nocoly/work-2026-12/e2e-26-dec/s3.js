await T.step(3, async c => {
  if (!(await one(N.co)).length) { const r = await imp('Contacts', 'Contacts', csv('contacts-clean.csv', [['Name', 'Phone'], [N.co, '0322876544'], [N.tr, '60322876545']]), 'imp-c'); c.saw('after import: ' + r.said); }
  for (const [name, phone, key] of [[N.co, '+60322876544', 'co2'], [N.tr, '+60322876545', 'tr2']]) {
    const r = await wait(name); c.eq('one record ' + key, r.length, 1); S[key] = r[0]._rowid;
    await c.until('Contacts', S[key], {'Active': 'on', 'Address Type': 'Contact', 'Account Receivable': /^220100/, 'Account Payable': /^440100/, 'Phone': phone}, 60);
  }
}, {limit: 240});
