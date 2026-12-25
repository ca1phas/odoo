const f = vf(); await X.b(f, /^\s*Clear\s*$/).catch(() => {});
await X.preset(f, 'TEST UAT POS Eat in (+10%)'); await X.tile(f, 'Tea'); await X.tile(f, 'Coffee'); await X.tile(f, 'T-shirt'); await X.w(f, /^M/); await line(f, 'T-shirt'); await X.keys(f, ['% Disc', '5']);
log(await payNow('Cash', ['1', '0', '0'])); 
const html = await f.evaluate(() => { window.dispatchEvent(new Event('beforeprint')); const h = document.documentElement.outerHTML; const seen = document.documentElement.className + ' | copies ' + document.querySelectorAll('.pos-till-paper').length + ' | copy on the screen: ' + getComputedStyle(document.querySelector('.pos-till-paper')).display; window.dispatchEvent(new Event('afterprint')); return { h, seen, after: document.documentElement.className + ' | copies ' + document.querySelectorAll('.pos-till-paper').length }; });
log(html.seen + ' || after: ' + html.after);
const p2 = await page.context().newPage(); await p2.setContent(html.h.replace(/<script[\s\S]*?<\/script>/g, ''), { waitUntil: 'domcontentloaded' }); await sleep(800);
await p2.pdf({ path: '/tmp/claude-0/s/904649822862/scratchpad/plugin_work/_t/receipt.pdf', format: 'A5' }); await p2.close();
await newOrder(); log(await ord((await lastOf(SESN)).id)); log(errsNow());
