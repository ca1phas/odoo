const p = ems.page, shot = n => p.screenshot({path: `shots/mrpr/imp${n}.jpg`, type: 'jpeg', quality: 45});
console.log('inputs on the page', await p.locator('input[type=file]').count(), 'buttons', JSON.stringify((await p.locator('button:visible, .Button:visible, [class*=upload]:visible').allInnerTexts()).map(x => x.replace(/\s+/g, ' ').slice(0, 60)).slice(0, 14)));
await shot(1);
