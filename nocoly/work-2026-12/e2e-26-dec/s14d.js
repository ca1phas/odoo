await T.step(6, async c => {
  let f = await view('Sales'); await Deck.go('Reporting', 'Sales'); await sleep(2000);
  log(await f.evaluate(() => JSON.stringify({btn: [...document.querySelectorAll('.dk-cp button, .dk-body button')].filter(e => e.offsetWidth).map(e => e.innerText.trim() || e.title).slice(0, 20), t: document.querySelector('.dk').innerText.replace(/\s+/g, ' ').slice(0, 500)})));
  await ems.shot('rep');
});
