{
const $ = (i) => document.getElementById(i); const E = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// four icons come from HAP's own font, so they are drawn here
const FONT = { cancel: ['0 0 24 24', '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 13.2-1.4 1.4L12 13.4l-3.2 3.2-1.4-1.4 3.2-3.2-3.2-3.2 1.4-1.4 3.2 3.2 3.2-3.2 1.4 1.4-3.2 3.2Z"/>'], close: ['0 0 24 24', '<path d="m19 6.4-1.4-1.4L12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6Z"/>'], done_all: ['0 0 24 24', '<path d="m17.6 7.4-1.4-1.4-6.3 6.3 1.4 1.4ZM21.8 6 11.3 16.6l-4.1-4.2-1.4 1.4 5.5 5.6L23.3 7.4ZM.4 13.8 6 19.4 7.4 18l-5.6-5.6Z"/>'], play_arrow: ['0 0 24 24', '<path d="M8 5v14l11-7Z"/>'], restore2: ['0 0 24 24', '<path d="M13 3a9 9 0 0 0-9 9H1l4 4 4-4H6a7 7 0 1 1 2 5l-1.400 1.400A9 9 0 1 0 13 3Zm-1 5v5l4.200 2.500.8-1.200-3.500-2.100V8Z"/>'], swap_horiz: ['0 0 24 24', '<path d="M7 11 3 15l4 4v-3h7v-2H7ZM21 9l-4-4v3h-7v2h7v3Z"/>'] };
const start = (D) => {
  const icon = (i) => { const v = D.icons[i] || FONT[i]; return v ? `<svg viewBox="${v[0]}" aria-hidden="true">${v[1]}</svg>` : ''; };
  const btn = (r) => `<span class="b ${r.v === 'keep' ? 'old' : r.k}">${r.v === 'keep' ? '' : icon(r.i)}${E(r.n)}</span>`;
  const li = (v) => D.rows.filter((r) => r.v === v).map((r) => `<li>${E(r.w)}: <b>${E(r.n)}</b></li>`).join('');
  $('keep').innerHTML = li('keep'); $('listonly').innerHTML = li('list');
  const top = Math.max(...D.crowd.map((c) => c.max));
  $('crowd').innerHTML = D.crowd.map((c) => `<div class="c"><b>${E(c.w)}</b><div class="bars"><div><i style="width:${(c.max / top) * 70}%"></i>${c.max} before</div><div><i style="width:${(c.now / top) * 70}%"></i>${c.now} now</div></div><p>Menus: ${c.top.filter(Array.isArray).map((m) => `<b>${E(m[0])}</b> (${m[1].map(E).join(', ')})`).join('; ')}</p></div>`).join('');
  const KEY = [['go', 'The next step', 'Confirm, Send, Create Invoice'], ['ok', 'Finish or approve', 'Validate, Approve, Pay'], ['tool', 'Look up, print, small help', 'Print Labels, Moves, Duplicate'], ['plan', 'Plan an activity', 'Schedule Activity, Launch Plan, Meeting'], ['care', 'Careful: takes something back', 'Reset to Draft, Archive, Credit Note'], ['stop', 'Stop: ends or removes', 'Cancel, Refuse, Delete Line']];
  $('key').innerHTML = KEY.map(([k, t, ex]) => { const l = ex.split(', ').map((n) => D.rows.find((r) => r.n === n && r.k === k && r.v !== 'keep')).filter(Boolean); return `<div><b>${t}</b><span class="x">${l.map(btn).join('')}</span><small>${D.rows.filter((r) => r.k === k && r.v !== 'keep').length} buttons</small></div>`; }).join('');
  const S = [['Invoices', 'Confirm'], ['Invoices', 'Pay'], ['Invoices', 'Credit Note'], ['Bank Transactions', 'Write Off'], ['Purchase Orders', 'Approve Order'], ['POS Orders', 'Refund'], ['Sessions', 'Accept Difference & Close'], ['Transfers', 'Validate'], ['Stock', 'Apply'], ['Orders', 'Apply Discount'], ['Contacts', 'Merge Contacts'], ['Employees', 'Archive'], ['Expenses', 'Approve']];
  $('sens').tBodies[0].innerHTML = S.map(([w, n]) => { const r = D.rows.find((x) => x.w === w && x.n === n && x.v !== 'keep'); return `<tr><td>${E(w)}: <b>${E(n)}</b></td><td>${r.r.map((i) => E(D.roles[i])).join(', ')}</td></tr>`; }).join('');
  const sheets = [...new Set(D.rows.map((r) => r.w))].sort(); $('w').innerHTML += sheets.map((w) => `<option>${E(w)}</option>`).join(''); $('r').innerHTML += D.roles.map((r, i) => `<option value="${i}">${E(r)}</option>`).join('');
  const NOTE = { keep: 'Hidden on purpose: other workflows run it', list: 'Only in the list' };
  const draw = () => {
    const q = $('q').value.trim().toLowerCase(), w = $('w').value, r = $('r').value; const l = D.rows.filter((x) => (!w || x.w === w) && (r === '' || x.r.includes(Number(r))) && (!q || `${x.n} ${x.d} ${x.w}`.toLowerCase().includes(q)));
    $('n').textContent = `${l.length} of ${D.rows.length} buttons`;
    $('all').innerHTML = sheets.filter((s) => l.some((x) => x.w === s)).map((s) => `<h3>${E(s)}</h3>` + l.filter((x) => x.w === s).map((x) => `<div class="row"><div>${btn(x)}</div><p>${E(x.d || 'Opens the list of that name.')}<small>Shows when: ${E(x.c)}</small>${x.v ? `<small><b>${NOTE[x.v]}</b></small>` : ''}</p>${x.v === 'keep' ? '<small>Nobody sees it</small>' : `<details><summary>${x.r.length ? `${x.r.length} ${x.r.length === 1 ? 'role' : 'roles'} and administrators` : 'Administrators only'}</summary><small>${x.r.map((i) => E(D.roles[i])).join(', ')}</small></details>`}</div>`).join('')).join('') || '<p>No button fits. Clear the search or choose another role.</p>';
  };
  ['q', 'w', 'r'].forEach((i) => $(i).addEventListener('input', draw)); $('f').addEventListener('submit', (e) => e.preventDefault()); draw();
};
const own = $('data'); if (own) start(JSON.parse(own.textContent)); else fetch('buttons.json').then((r) => r.json()).then(start, () => { $('all').textContent = 'The list could not be read. Load the page again.'; });
}
