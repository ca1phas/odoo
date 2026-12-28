// Reads the first sheet of an Excel (.xlsx) or CSV file in the browser: its headings, and its rows with their number in the file. Nothing is sent.
const xml = (s) => new DOMParser().parseFromString(s, 'application/xml'); const all = (n, name) => [...n.getElementsByTagNameNS('*', name)];
const inflate = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
function unzip(buf) { // { name of a part: () => its text }
  const v = new DataView(buf); const b = new Uint8Array(buf); const say = new TextDecoder(); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e -= 1;
  if (e < 0) throw new Error('This is not an Excel file. Save it as .xlsx or CSV and choose it again.');
  const parts = {}; let p = v.getUint32(e + 16, true);
  for (let i = v.getUint16(e + 10, true); i > 0; i -= 1) {
    const how = v.getUint16(p + 10, true); const size = v.getUint32(p + 20, true); const n = v.getUint16(p + 28, true); const at = v.getUint32(p + 42, true);
    parts[say.decode(b.subarray(p + 46, p + 46 + n))] = async () => { const from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true); const raw = b.subarray(from, from + size); return say.decode(how ? await inflate(raw) : raw); };
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return parts;
}
const column = (ref) => [...ref.replace(/\d+/, '')].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
const words = (n) => all(n, 't').filter((t) => t.parentNode.localName !== 'rPh').map((t) => t.textContent).join('');
async function xlsx(buf) {
  const z = unzip(buf); if (!z['xl/workbook.xml']) throw new Error('This is not an Excel file. Save it as .xlsx or CSV and choose it again.');
  const first = all(xml(await z['xl/workbook.xml']()), 'sheet').find((s) => !/hidden/i.test(s.getAttribute('state') || '')); const id = first.getAttribute('r:id');
  const to = all(xml(await z['xl/_rels/workbook.xml.rels']()), 'Relationship').find((r) => r.getAttribute('Id') === id).getAttribute('Target').replace(/^\//, '');
  const shared = z['xl/sharedStrings.xml'] ? all(xml(await z['xl/sharedStrings.xml']()), 'si').map(words) : [];
  const rows = all(xml(await z[to.startsWith('xl/') ? to : `xl/${to}`]()), 'row').map((r, i) => {
    const cells = []; all(r, 'c').forEach((c, j) => { const t = c.getAttribute('t'); const ref = c.getAttribute('r'); const v = all(c, 'v')[0]; cells[ref ? column(ref) : j] = t === 'inlineStr' ? words(c) : !v ? '' : t === 's' ? shared[Number(v.textContent)] : v.textContent; });
    return { n: Number(r.getAttribute('r')) || i + 1, cells: Array.from(cells, (x) => x || '') };
  });
  return { sheet: first.getAttribute('name'), rows };
}
function csv(s) {
  const top = s.split('\n')[0]; const sep = [',', ';', '\t'].sort((a, b) => top.split(b).length - top.split(a).length)[0]; const rows = []; let row = []; let cell = ''; let quoted = false;
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (quoted) { if (c !== '"') cell += c; else if (s[i + 1] === '"') { cell += c; i += 1; } else quoted = false; } else if (c === '"') quoted = true;
    else if (c === sep || c === '\n') { row.push(cell); cell = ''; if (c === '\n') { rows.push(row); row = []; } } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) rows.push(row.concat(cell));
  return { sheet: '', rows: rows.map((cells, i) => ({ n: i + 1, cells })) };
}
export async function readSheet(file) {
  const buf = await file.arrayBuffer(); let got;
  if (/\.xlsx$/i.test(file.name)) got = await xlsx(buf);
  else if (/\.csv$/i.test(file.name)) { let s; try { s = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { throw new Error('The letters of this CSV file cannot be read. Save it as "CSV UTF-8" or as .xlsx and choose it again.'); } got = csv(s); } else throw new Error('Choose an Excel file (.xlsx) or a CSV file.');
  const rows = got.rows.map((r) => ({ n: r.n, cells: r.cells.map((x) => String(x).trim()) })).filter((r) => r.cells.some(Boolean));
  if (rows.length < 2) throw new Error('There are no rows under the headings of this file.');
  return { name: file.name, sheet: got.sheet, head: rows[0].cells, rows: rows.slice(1) };
}
