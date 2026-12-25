await newWin('POS Payment Methods'); await field('Journal').locator('.border-dashed').click(); await sleep(4000);
log((await vf().locator('.fixed').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').slice(0, 400)).join('\n---\n'));
