// The code on a receipt that leads to the page where a customer asks for the e-invoice.
// Copied as it is from the shop's real till: the script in the field "Terminal Cashier Screen" of POS Terminals (26 December 2026, version 50).
// Change it there first, then copy it here again.

// A QR code drawn by the register itself (ISO/IEC 18004: bytes, error correction M, versions 1 to 10, up to 213 characters), so that no other site
// ever sees a receipt's link. qr_check.js compares it, square by square, with another library's.
function qrMatrix(text, forced) {
  const bytes = []; for (const c of unescape(encodeURIComponent(text))) bytes.push(c.charCodeAt(0));
  // version: error bytes a block, blocks as [how many, data bytes]
  const M = [null, [10, [[1, 16]]], [16, [[1, 28]]], [26, [[1, 44]]], [18, [[2, 32]]], [24, [[2, 43]]], [16, [[4, 27]]], [18, [[4, 31]]], [22, [[2, 38], [2, 39]]], [22, [[3, 36], [2, 37]]], [26, [[4, 43], [1, 44]]]];
  const room = (v) => M[v][1].reduce((a, b) => a + b[0] * b[1], 0);
  let v = 1; while (v <= 10 && room(v) * 8 < 4 + (v > 9 ? 16 : 8) + bytes.length * 8) v++;
  if (v > 10) return null;
  const bits = [], push = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >>> i) & 1); };
  push(4, 4); push(bytes.length, v > 9 ? 16 : 8); bytes.forEach((b) => push(b, 8)); push(0, Math.min(4, room(v) * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; data.length < room(v); p++) data.push(p % 2 ? 17 : 236);
  // the error bytes: what is left when the data is divided by the generator, in GF(256)
  const exp = [], log = []; for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x = x << 1 ^ (x > 127 ? 285 : 0); }
  const times = (a, b) => (a && b ? exp[(log[a] + log[b]) % 255] : 0), ec = M[v][0];
  let gen = [1]; for (let i = 0; i < ec; i++) { const next = gen.concat([0]); gen.forEach((g, k) => { next[k + 1] ^= times(g, exp[i]); }); gen = next; }
  const blocks = []; let at = 0;
  M[v][1].forEach(([n, size]) => { for (let k = 0; k < n; k++) { const d = data.slice(at, at + size), r = d.concat(Array(ec).fill(0)); at += size; for (let i = 0; i < size; i++) { const f = r[i]; if (f) gen.forEach((g, j) => { r[i + j] ^= times(g, f); }); } blocks.push([d, r.slice(size)]); } });
  const out = []; for (let i = 0; i < 44; i++) blocks.forEach((b) => { if (i < b[0].length) out.push(b[0][i]); }); for (let i = 0; i < ec; i++) blocks.forEach((b) => out.push(b[1][i]));
  // the fixed squares
  const n = 17 + 4 * v, grid = Array.from({ length: n }, () => Array(n).fill(null)), set = (r, c, x) => { if (r >= 0 && c >= 0 && r < n && c < n) grid[r][c] = x ? 1 : 0; };
  [[0, 0], [0, n - 7], [n - 7, 0]].forEach(([r, c]) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const d = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(r + i, c + j, d !== 2 && d < 4); } });
  const centers = v < 2 ? [] : v < 7 ? [6, n - 7] : [6, (n - 1) / 2, n - 7];
  centers.forEach((r) => centers.forEach((c) => { if (grid[r][c] === null) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); }));
  for (let i = 8; i < n - 8; i++) { if (grid[6][i] === null) set(6, i, i % 2 === 0); if (grid[i][6] === null) set(i, 6, i % 2 === 0); }
  const rest = (x, poly, size) => { let r = x; for (let i = 31 - Math.clz32(r); i >= size; i = 31 - Math.clz32(r)) r ^= poly << (i - size); return r; };
  const notes = (g, mask) => {
    const f = (mask << 10 | rest(mask << 10, 1335, 10)) ^ 21522, bit = (i) => (f >>> i) & 1;
    for (let i = 0; i < 15; i++) { g[i < 6 ? i : i < 8 ? i + 1 : n - 15 + i][8] = bit(i); g[8][i < 8 ? n - 1 - i : i < 9 ? 7 : 14 - i] = bit(i); }
    g[n - 8][8] = 1;
    if (v > 6) { const w = v << 12 | rest(v << 12, 7973, 12); for (let i = 0; i < 18; i++) { const x = (w >>> i) & 1, a = Math.floor(i / 3), b = i % 3 + n - 11; g[a][b] = x; g[b][a] = x; } }
  };
  notes(grid, 0);
  const free = grid.map((r) => r.map((x) => x === null)), flips = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  let k = 0; for (let c = n - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; [c, c - 1].forEach((d) => { if (free[r][d]) { grid[r][d] = k < out.length * 8 ? (out[k >> 3] >>> (7 - (k & 7))) & 1 : 0; k++; } }); } }
  // the mask that reads best: few runs of one colour, few blocks, nothing like a corner, as much dark as light
  const cost = (g) => {
    let s = 0, dark = 0; const turned = g[0].map((_, c) => g.map((r) => r[c]));
    [g, turned].forEach((m) => m.forEach((r) => { let run = 1; for (let i = 1; i <= n; i++) { if (i < n && r[i] === r[i - 1]) run++; else { if (run > 4) s += run - 2; run = 1; } } const t = r.join(''); for (let i = 0; i + 11 <= n; i++) { const w = t.substr(i, 11); if (w === '10111010000' || w === '00001011101') s += 40; } }));
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { dark += g[r][c]; if (r && c && g[r][c] === g[r - 1][c] && g[r][c] === g[r][c - 1] && g[r][c] === g[r - 1][c - 1]) s += 3; }
    return s + 10 * Math.floor(Math.abs(dark * 100 / (n * n) - 50) / 5);
  };
  let best = null, least = Infinity;
  for (let m = 0; m < 8; m++) { if (forced !== undefined && forced !== m) continue; const g = grid.map((r, i) => r.map((x, j) => (free[i][j] ? x ^ (flips[m](i, j) === 0 ? 1 : 0) : x))); notes(g, m); const p = cost(g); if (p < least) { least = p; best = g; } }
  return best;
}
// as the path of a drawing whose side is the squares and four of white around them: {size, path}
export function qrPath(text) {
  const g = qrMatrix(text); if (!g) return null;
  return { size: g.length + 8, path: g.map((r, i) => r.map((x, j) => (x ? 'M' + (j + 4) + ' ' + (i + 4) + 'h1v1h-1z' : '')).join('')).join('') };
}
