// the app shows dates as DD/MM/YYYY and times as hh:mm:ss AM/PM since 25 Dec: type them like that
ems.setDate = async function (box, c, val) {
  const p = this.page; if (!(await box.locator('input').count())) { await box.click(); await sleep(200); }
  const inp = box.locator('input').first(); await inp.click(); await sleep(250);
  if (val === '' || val === null) { await this.closePop(); await box.hover(); await box.locator('.hap-picker-clear').click(); await sleep(200); return; }
  const m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?$/.exec(String(val)); let t = String(val);
  if (m) { t = `${m[3]}/${m[2]}/${m[1]}`; if (c.type === 16) { const h = Number(m[4] || 0); t += ` ${String(h % 12 || 12).padStart(2, '0')}:${m[5] || '00'}:${m[6] || '00'} ${h < 12 ? 'AM' : 'PM'}`; } }
  await inp.fill(t); await sleep(300);
  const pop = p.locator('.hap-picker-dropdown:visible').last(), ok = pop.locator('.hap-picker-ok button');
  if (await ok.count() && await ok.isEnabled().catch(() => false)) await ok.click(); else await p.keyboard.press('Enter');
  await sleep(300); await this.closePop();
  const got = await box.locator('input').first().inputValue().catch(() => ''); if (got && got !== t) log('date typed', t, 'but the box says', got);
};
log('dates helper ready');
