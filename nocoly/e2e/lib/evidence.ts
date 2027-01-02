import { Page } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { screens } from './data';

const words = new Set<string>();
for (const s of screens) { for (const w of [s.name, s.newLabel || '', ...s.section.split(' > '), ...s.views.map(v => v.name), ...s.fields.flatMap(f => [f.name, f.tab || '', f.hint || '', ...Object.values(f.options || {})]), ...s.buttons.flatMap(b => [b.name, b.ok || '', b.note]), ...s.rules.map(r => r.message || '')]) if (w) words.add(w.replace(/\s+/g, ' ').trim()); }

/** A picture for the report. Every text that is neither a label of the app, nor a record of this run, nor one of the values to show, is covered; so are photos. */
export async function evidence(page: Page, file: string, run: string, show: string[] = [], sharp = true) {
  const dir = path.join(__dirname, '..', 'evidence'); fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(({ words, run, show }) => {
    const known = new Set(words), t = (s: string) => s.replace(/[\u00a0\ue000-\uf8ff]/g, ' ').replace(/\s+/g, ' ').trim(), UI = /^(\*|\d{1,3}|Submit|Save|Cancel|OK|Close|Search|Query|Reset|Comments|Log|Create Record|Create|Edit|Delete|More|To-do|EMS|Select Role|AI Action|Number|Add a row|Expand|Collapse|Yes|No|Please .*|.*(must|cannot|can't|required|permission|not allowed|error|invalid|failed|already).*)$/i;
    const own = (e: Element | null): boolean => !!e && !!(e.closest('[class*="row-id-"], .recordCoverCard, .boardDataRecordItem, .hap-message, .hap-notification')?.textContent || '').includes(run);
    const form = [...document.querySelectorAll('.recordInfoCon, .workSheetNewRecord, .childTableRowDetailDialog')].filter(f => (f.textContent || '').includes(run) || [...f.querySelectorAll('input,textarea')].some((i: any) => i.value.includes(run)));
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), nodes: Text[] = []; while (w.nextNode()) nodes.push(w.currentNode as Text);
    for (const n of nodes) { const v = t(n.data), p = n.parentElement; if (!v || !p || ['STYLE', 'SCRIPT'].includes(p.tagName)) continue; if (known.has(v) || UI.test(v) || v.includes(run) || show.some(s => v.includes(s)) || own(p)) continue;
      const member = p.closest('[class*=user i], [class*=member i], [class*=owner i], [class*=avatar i], .controlTags'); if (!member && form.some(f => f.contains(p)) && !/@|\+?\d{9,}/.test(v)) continue; n.data = n.data.replace(/[^\s]/g, '•'); }
    document.querySelectorAll<HTMLInputElement>('input,textarea').forEach(i => { if (i.value && !i.value.includes(run) && !form.some(f => f.contains(i))) i.style.filter = 'blur(6px)'; });
    document.querySelectorAll<HTMLElement>('img, iframe, canvas').forEach(i => { i.style.filter = 'blur(10px)'; });
  }, { words: [...words], run, show });
  if (!sharp) { await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 70 }); return; }
  const cdp = await page.context().newCDPSession(page), v = page.viewportSize()!; await cdp.send('Emulation.setDeviceMetricsOverride', { width: v.width, height: v.height, deviceScaleFactor: 2, mobile: false });
  await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 55, scale: 'device' });
}
