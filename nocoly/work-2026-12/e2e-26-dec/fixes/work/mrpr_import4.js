const p = ems.page, shot = n => p.screenshot({path: `shots/mrpr/imp${n}.jpg`, type: 'jpeg', quality: 45});
const dlg = () => p.locator('.mui-dialog-dialog:visible, .hap-modal:visible, [class*=dialog]:visible').filter({hasText: /import/i}).last();
const btn = async re => { const b = p.locator('button:visible, .Button:visible, .ming.Button:visible').filter({hasText: re}).last(); const n = await b.count(); if (n) await b.click(); return n; };
console.log('next', await btn(/^\s*Next Step\s*$/)); await sleep(6000); await shot(3); console.log('3', (await dlg().innerText().catch(e => 'no window')).replace(/\s+/g, ' ').slice(0, 500));
console.log('next', await btn(/^\s*Next Step\s*$/)); await sleep(5000); await shot(4); console.log('4', (await dlg().innerText().catch(e => 'no window')).replace(/\s+/g, ' ').slice(0, 700)); console.log('buttons', JSON.stringify((await p.locator('button:visible, .Button:visible').allInnerTexts()).slice(-6)));
