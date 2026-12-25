// The till's sums: taxes, prices, cash rounding and totals. Plain functions without a worksheet, a field or a screen in them.
// Copied as it is from the shop's real till: the script in the field "Terminal Cashier Screen" of POS Terminals (25 December 2026, version 47; the worksheet was called POS System before).
// Change it there first, then copy it here again.

// ── money ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Two decimals, a half away from zero, on both sides of zero: a refund comes to exactly what its sale came to. The server's
// formulas give the same figures as long as they are written without spaces (54-pos-register.md, "How HAP rounds").
export function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100 + 0; }

// ── taxes ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// taxes: {id: {name, rate, percent, included, active, seq, positions: [fiscal position ids], replaces: [tax ids]}}
export function byOrder(taxes) { return (a, b) => (taxes[a].seq - taxes[b].seq) || (taxes[a].name < taxes[b].name ? -1 : taxes[a].name > taxes[b].name ? 1 : 0); }
// What a product's taxes become under a fiscal position (account.fiscal.position map_tax; fpos_swap.js does it on orders): every
// tax of the position that lists a product tax under Replaces stands in for it; a tax nothing replaces stays only when it belongs
// to no position or to this one. Without a position they stay as they are. Archived taxes are left out.
export function mapTaxes(ids, position, taxes) {
  const out = [];
  const add = (id) => { if (out.indexOf(id) < 0) out.push(id); };
  (ids || []).filter((id) => taxes[id] && taxes[id].active).forEach((id) => {
    if (!position) { add(id); return; }
    const instead = Object.keys(taxes).filter((t) => taxes[t].active && taxes[t].positions.indexOf(position) >= 0 && taxes[t].replaces.indexOf(id) >= 0);
    if (instead.length) instead.forEach(add);
    else if (!taxes[id].positions.length || taxes[id].positions.indexOf(position) >= 0) add(id);
  });
  return out.sort(byOrder(taxes));
}
// {all, included}: the percentages added up, as an invoice line adds them, and how much of it is already in the price.
export function ratesOf(ids, taxes) {
  let all = 0, included = 0;
  (ids || []).forEach((id) => {
    const t = taxes[id];
    if (!t || !t.percent) return;
    all += t.rate;
    if (t.included) included += t.rate;
  });
  return { all: Math.round(all * 10000) / 10000, included: Math.round(included * 10000) / 10000 };
}
// One line. `gross` is what the customer sees beside the product: the price with the taxes that are in it.
export function lineSums(price, qty, disc, rates) {
  const all = rates.all || 0, inc = rates.included || 0;
  const g = price * qty * (1 - (disc || 0) / 100);
  const inside = R(g * inc / (100 + inc));
  const sub = R(g - inside);
  const tax = R(inside + sub * (all - inc) / 100);
  return { gross: R(g), sub, tax, total: R(sub + tax) };
}
// A line's tax shared over its taxes, as the ledger shares it (ledger_post.js): each its own percentage of the base, the last the rest.
export function taxParts(sums, ids, taxes) {
  const list = (ids || []).filter((id) => taxes[id]);
  const paying = list.filter((id) => taxes[id].percent && taxes[id].rate);
  let left = sums.tax;
  return list.map((id) => {
    const t = taxes[id];
    let amount = 0;
    if (paying.indexOf(id) >= 0) { amount = id === paying[paying.length - 1] ? R(left) : R(sums.sub * t.rate / 100); left -= amount; }
    return { id, name: t.name, rate: t.rate, base: sums.sub, amount };
  });
}
// Several lines' parts added up, one entry per tax, in the taxes' order.
export function taxTotals(parts) {
  const by = {}, order = [];
  parts.forEach((p) => {
    if (!by[p.id]) { by[p.id] = { id: p.id, name: p.name, rate: p.rate, base: 0, amount: 0 }; order.push(p.id); }
    by[p.id].base = R(by[p.id].base + p.base);
    by[p.id].amount = R(by[p.id].amount + p.amount);
  });
  return order.map((id) => by[id]);
}

// ── a discount on the whole sale (pos_discount), a service charge (a preset's) ───────────────────────────────────────────
// Lines {ids, rates, gross} brought together by their taxes: one entry per set of taxes, its gross added up.
export function groupsOf(lines) {
  const by = {}, order = [];
  lines.forEach((l) => {
    const k = l.ids.slice().sort().join(',');
    if (!by[k]) { by[k] = { key: k, ids: l.ids, rates: l.rates, gross: 0 }; order.push(k); }
    by[k].gross = R(by[k].gross + l.gross);
  });
  return order.map((k) => by[k]);
}
// Lines added to a whole sale, one per set of taxes, so that every tax moves with the goods it is on: a discount (sign -1) or a service charge
// (sign 1). value: a percentage, or (type 'fixed') an amount with the taxes in it; a discount is never more than the sale.
export function shareLines(groups, value, type, sign) {
  const line = (g, price) => ({ ids: g.ids, rates: g.rates, price: R(price) });
  const total = (l) => lineSums(l.price, 1, 0, l.rates).total;
  if (type !== 'fixed') return groups.map((g) => line(g, sign * g.gross * value / 100)).filter((l) => l.price);
  const all = R(groups.reduce((a, g) => a + lineSums(g.gross, 1, 0, g.rates).total, 0));
  if (!(all > 0) || !(value > 0)) return [];
  const amount = sign < 0 ? Math.min(value, all) : value;
  const out = groups.map((g) => line(g, sign * g.gross * amount / all));
  // what rounding left over goes to the largest of them
  const off = R(sign * amount - out.reduce((a, l) => a + total(l), 0));
  if (off) {
    const big = out.reduce((a, l) => (Math.abs(l.price) > Math.abs(a.price) ? l : a), out[0]);
    big.price = R(big.price + off / (1 + ((big.rates.all || 0) - (big.rates.included || 0)) / 100));
  }
  return out.filter((l) => l.price);
}
// A sale's discount line when goods come back: as much of it as the goods returned (gross) are of the goods sold with it (gross). The quantity
// is that share, in hundredths, and the price makes the amount exact. left: how much of the line has not been taken back yet; whole: whether
// everything that was left of the goods comes back.
export function discountBack(price, sold, back, left, whole) {
  if (!sold || !back || !(left > 0)) return { qty: 0, price };
  if (whole && left >= 1) return { qty: -1, price };
  const share = Math.min(1, Math.abs(back) / Math.abs(sold));
  const qty = whole ? left : Math.max(0.01, Math.min(left, R(share)));
  return { qty: -qty, price: R(R(price * share) / qty) };
}

// ── combos (point_of_sale product_template_accounting.js getComboPrice) ──────────────────────────────────────────────────
// What one combo is made of. slots: its choices {id, base: the price of one more of it (the lowest of its products), free: how many are in the
// combo's price, items: [{id, extra}]}; picks: {choice: {item: quantity}}. Gives [{slot, item, base, extra, each, free}], what the combo's price
// covers first. The last piece that shares that price is one unit, so that it can take what the rounding of the others leaves.
export function comboPieces(slots, picks) {
  const free = [], more = [];
  slots.forEach((s) => {
    let left = s.free;
    s.items.forEach((it) => {
      const qty = (picks[s.id] || {})[it.id] || 0, within = Math.min(qty, left);
      const piece = (each, isFree) => ({ slot: s.id, item: it.id, base: s.base, extra: it.extra, each, free: isFree });
      left -= within;
      if (within) free.push(piece(within, true));
      if (qty > within) more.push(piece(qty - within, false));
    });
  });
  const share = free.length ? free : more, last = share[share.length - 1];
  if (last && last.each > 1) { last.each -= 1; share.push({ ...last, each: 1 }); }
  return free.concat(more);
}
// Their unit prices: the combo's own price shared by what each choice is worth, then the item's extra price. A piece beyond the free ones costs
// the choice's price as well; where nothing is free, the combo's price is shared over those.
export function comboPrices(price, pieces) {
  const some = pieces.some((p) => p.free), share = pieces.filter((p) => p.free === some), last = share[share.length - 1];
  const worth = share.reduce((a, p) => a + p.base * p.each, 0), count = share.reduce((a, p) => a + p.each, 0);
  let left = price;
  return pieces.map((p) => {
    let unit = p.free ? 0 : R(p.base);
    if (p.free === some) {
      const part = R(worth ? p.base * price / worth : price / count);
      left = R(left - part * p.each);
      unit += part + (p === last ? left : 0);
    }
    return R(unit + p.extra);
  });
}

// ── cash rounding (account.cash.rounding) ────────────────────────────────────────────────────────────────────────────────
// how: 'UP', 'DOWN' or 'HALF-UP' (Nearest). `toStep` treats both signs alike, `toStepBack` turns the way round for what goes back.
export function step(x, size, how) {
  if (!x || !size) return x || 0;
  const q = Math.abs(x) / size;
  const n = how === 'UP' ? Math.ceil(q - 1e-7) : how === 'DOWN' ? Math.floor(q + 1e-7) : how === 'HALF-DOWN' ? Math.ceil(q - 0.5 - 1e-7) : Math.floor(q + 0.5 + 1e-7);
  return R((x < 0 ? -1 : 1) * n * size);
}
export function back(how) { return how === 'UP' ? 'DOWN' : how === 'DOWN' ? 'UP' : 'HALF-DOWN'; }
export function toStep(x, m) { return step(x, m.step, m.how); }
export function toStepBack(x, m) { return step(x, m.step, x < 0 ? back(m.how) : m.how); }
// Where a payment stands (point_of_sale pos_order_accounting.js): total and pays signed as the order is (a refund below zero).
//   rounding  what the rounding adds to the total (10.02 paid with 10.00 in cash: -0.02), 0 until it is covered
//   left      still to pay, 0 once covered; change  what goes back; covered  whether the order can be closed
// m: null, or {step, how, cashOnly}. Rounding only cash: a card pays its exact share, and the cash rounds what is left.
export function payState(total, pays, m) {
  const s = total < 0 ? -1 : 1;
  const paid = R(pays.reduce((a, p) => a + (p.amount || 0), 0));
  const rounds = !!m && (!m.cashOnly || pays.some((p) => p.isCash));
  const due = m && !m.cashOnly ? toStep(total, m) : total;
  const open = R(due - paid) * s;
  const left = open <= 0 ? 0 : rounds && toStepBack(open, m) === 0 ? 0 : open;
  const rest = R(total - paid) * s;
  const settled = rounds && (rest <= 0 || toStepBack(rest, m) === 0);
  const rounding = settled ? R(s * (toStepBack(rest, m) - rest)) : 0;
  let change = 0;
  if (open < 0) { const over = R(Math.abs(total) - Math.abs(paid) + s * rounding); change = -(m ? toStepBack(over, m) : over) + 0; }
  return { paid, due, left: R(left * s), rounding, change: R(change), covered: left === 0 };
}
// What a method is asked for when it is added: what is left, in cash rounded.
export function askFor(total, pays, isCash, m) {
  const st = payState(total, pays, m);
  return isCash && m && m.cashOnly ? toStep(st.left, m) : st.left;
}

// ── prices (product.pricelist, as pricing_block.js works them out on order lines) ────────────────────────────────────────
// p: {id, tmplId, price, extra, cost, path: [its category, the one above, …]}; rules: {pricelist, compute: 'fixed'|'markup'|'discount',
// base: 'list'|'cost'|'other', basePl, fixed, pct (below zero for a surcharge), round, fee, minMargin, maxMargin, minQty, start, end,
// no, tmpl, variant, categ}. now: 'YYYY-MM-DD HH:MM:SS'. Gives {price, rule}; a price list that leads back to itself gives the sales price.
export function roundTo(value, size) { if (!size || !value) return value; const n = Math.abs(value) / size; return (value < 0 ? -1 : 1) * Math.floor(n + 0.5 + 1e-9) * size; }
export function ruleFor(listId, p, qty, rules, now) {
  const fits = rules.filter((r) => r.pricelist === listId && (!r.start || r.start <= now) && (!r.end || r.end >= now)
    && (!r.tmpl || r.tmpl === p.tmplId) && (!r.variant || r.variant === p.id) && (!r.categ || p.path.indexOf(r.categ) >= 0));
  const rank = (r) => (r.categ ? 2 : r.variant ? 0 : r.tmpl ? 1 : 3);
  // the variant, the product, the deepest category, everything; then the highest quantity, then the newest rule
  fits.sort((a, b) => rank(a) - rank(b) || (b.minQty || 0) - (a.minQty || 0)
    || (a.categ ? p.path.indexOf(a.categ) : 0) - (b.categ ? p.path.indexOf(b.categ) : 0) || (b.no || 0) - (a.no || 0));
  return fits.find((r) => !r.minQty || Math.abs(qty) >= r.minQty) || null;
}
export function priceOf(listId, p, qty, rules, now, depth) {
  const rule = listId ? ruleFor(listId, p, qty, rules, now) : null;
  if (!rule) return { price: p.price, rule: null };
  if (rule.compute === 'fixed') return { price: rule.fixed + (rule.variant ? 0 : p.extra || 0), rule };
  let base = p.price;
  if (rule.base === 'cost') base = p.cost || 0;
  if (rule.base === 'other' && rule.basePl) {
    if ((depth || 0) >= 10) return { price: p.price, rule: null, loops: true };
    const other = priceOf(rule.basePl, p, qty, rules, now, (depth || 0) + 1);
    if (other.loops) return { price: p.price, rule: null, loops: true };
    base = other.price;
  }
  let price = base - base * (rule.pct || 0) / 100;
  if (rule.round) price = roundTo(price, rule.round);
  if (rule.fee) price += rule.fee;
  if (rule.minMargin) price = Math.max(price, base + rule.minMargin);
  if (rule.maxMargin) price = Math.min(price, base + rule.maxMargin);
  return { price, rule };
}
