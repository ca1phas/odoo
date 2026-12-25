// The till (register/, the selling screen of the shop's real till) over the whole page, as Odoo's point of sale hides the menus behind it. It
// lives beside the deck: while another page stands in front it stays, hidden, and the order on it with it. It only sells; opening and counting is
// posCash.js, lists and forms are the deck's.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Icon from '../../ui/Icon.js';
import { Dialog, Problem, Spin, useDeck } from '../../ui/kit.js';
import { record, search, useLoad } from '../../hap/rows.js';
import { getSchema, wsId } from '../../hap/schema.js';
import { changed, openNewWindow } from '../../hap/api.js';
import { field } from '../../hap/schema.js';
import { text } from '../../hap/format.js';
import Till from '../register/index.js';
import { address } from '../pos.js';
import { OpenRegister, liveSession } from './posCash.js';
import { linkOf, say } from './posParts.js';

const LAST = 'pos-view-last-terminal'; // the same key as the page before this one, so that everybody's terminal is still known
export const lastTerminal = () => { try { return localStorage.getItem(LAST) || ''; } catch (e) { return ''; } };
const remember = (id) => { try { localStorage.setItem(LAST, id); } catch (e) { /* not kept */ } };
const CSS = '.pos-over{position:fixed;inset:0;z-index:900;background:var(--view);overflow:auto;font:400 14px/1.5 var(--font);color:var(--text);-webkit-font-smoothing:antialiased}.pos-over[hidden]{display:none}.pos-choose{display:grid;gap:6px}.pos-choose button{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:var(--radius);text-align:left;background:var(--view);color:var(--text);font:inherit;cursor:pointer}.pos-choose button:hover{border-color:var(--action);background:var(--action-soft)}.pos-choose small{margin-left:auto;color:var(--muted)}';

let host = null; // { el, root, props }: one till at a time
function draw(p) {
  if (!host) { const el = document.createElement('div'); el.className = 'pos-over'; el.hidden = true; document.body.appendChild(el); host = { el, root: createRoot(el), props: { terminal: null, visible: false, order: null } }; }
  host.props = { ...host.props, ...p }; const { terminal, visible, ...rest } = host.props; host.el.hidden = !visible || !terminal;
  host.root.render(terminal ? <Till key={terminal.rowid} terminal={terminal} visible={!!visible} {...rest} /> : null);
}
// for the tests: what stands on the screen
if (typeof window !== 'undefined') window.__till = () => host && { id: host.props.terminal && host.props.terminal.rowid, visible: !host.el.hidden };

async function terminals(shopId) {
  const s = await getSchema('POS Terminals'); const r = await search({ ws: 'POS Terminals', domain: shopId ? [['POS Configuration', '=', shopId]] : [], sort: [{ f: 'Terminal Name' }], size: 200, fields: ['Terminal Name', 'POS Configuration'] });
  return r.rows.map((x) => ({ id: x.rowid, name: say(s, x, 'Terminal Name') || 'Unnamed terminal', shop: linkOf(s, x, 'POS Configuration') }));
}
export default function PosRegister() {
  const { stack, back, openMenu, openRecord, setTitle } = useDeck(); const top = stack[stack.length - 1]; const { mem } = top; const from = mem.from || {}; const [ask, setAsk] = useState(null); const depth = useRef(stack.length); depth.current = stack.length;
  // whose till: the terminal itself, one of the shop of a session or an order, or the last one used here
  const got = useLoad(async () => {
    let id = from.terminal || (from.ws === 'POS Terminals' && from.rowId) || ''; let shop = from.ws === 'POS Configs' ? { id: from.rowId, name: from.title } : null;
    if (!id && (from.ws === 'Sessions' || from.ws === 'POS Orders')) { const s = await getSchema(from.ws); const row = from.row || await record(from.ws, from.rowId); shop = linkOf(s, row, from.ws === 'Sessions' ? 'POS Configuration' : 'Point of Sale'); if (!shop && from.ws === 'POS Orders') { const ses = linkOf(s, row, 'Session'); const ss = ses && await getSchema('Sessions'); shop = ses && linkOf(ss, await record('Sessions', ses.id), 'POS Configuration'); } if (!shop) throw new Error('This record names no point of sale.'); }
    let list = null; if (!id) { list = await terminals(shop && shop.id); const last = lastTerminal(); const one = mem.chosen || (list.length === 1 && shop ? list[0].id : (list.find((x) => x.id === last) || {}).id); if (!one) return { list, shop }; id = one; }
    if (host && host.props.terminal && host.props.terminal.rowid === id) return { terminal: host.props.terminal }; // it still stands there, with its order
    return { terminal: await record('POS Terminals', id) };
  }, ['pos-register', top.id, mem.chosen || ''], { live: false });
  const terminal = got.data && got.data.terminal; const order = from.give || (from.kind ? { kind: from.kind, id: from.rowId, name: from.title } : null);
  const leave = useCallback(() => { changed(wsId('POS Orders')); openMenu('pos.dashboard'); }, [openMenu]); // the till stays behind the page: Continue Selling finds the order as it was
  const go = useCallback(async (place) => {
    if (place === 'orders') { changed(wsId('POS Orders')); if (depth.current > 1) back(depth.current - 2); else openMenu('pos.orders'); return; } // back from an order left unpaid: to its form
    const s = await getSchema('POS Terminals'); const shop = linkOf(s, host.props.terminal, 'POS Configuration'); if (!shop) return; const live = await liveSession(shop.id);
    if (live && live.state === 'Closing Control') openRecord('Sessions', live.id, live.name, { action: 'pos.sessions' }); else setAsk(shop);
  }, [back, openMenu, openRecord]);
  useEffect(() => {
    if (!terminal) return undefined; remember(terminal.rowid); address.used = true; let gone = false;
    getSchema('POS Terminals').then((s) => !gone && setTitle(top.id, text(s.titleField, terminal[s.titleField.id]) || 'Register'), () => {});
    draw({ terminal, visible: true, order, onTaken: () => { delete from.kind; delete from.give; draw({ order: null }); }, onBack: leave, go }); return () => { gone = true; draw({ visible: false }); };
  }, [terminal, leave, go]); // eslint-disable-line
  const add = async () => { const s = await getSchema('POS Terminals'); const { shop } = got.data; openNewWindow(s, shop ? { [field(s, 'POS Configuration').id]: JSON.stringify([{ sid: shop.id, name: shop.name }]) } : {}, () => got.reload()); };
  const list = got.data && got.data.list;
  return (
    <><style>{CSS}</style>
      {got.error ? <Problem error={got.error} onRetry={got.reload} /> : !terminal && !list && <p className="dk-empty"><Spin size={26} /></p>}
      {list && !terminal && <Dialog title={order ? `Choose the terminal for order ${order.name}` : got.data.shop ? `Choose a terminal of ${got.data.shop.name}` : 'Choose a terminal'} size="sm" onClose={() => (depth.current > 1 ? back(depth.current - 2) : openMenu('pos.dashboard'))} footer={<button type="button" className="dk-btn second" onClick={add}><Icon name="plus" size={13} /> New Terminal</button>}>
        <div className="pos-choose">{list.map((x) => <button type="button" key={x.id} onClick={() => { mem.chosen = x.id; got.reload(); }}><Icon name="play" size={14} />{x.name}{!got.data.shop && x.shop && <small>{x.shop.name}</small>}</button>)}{!list.length && <p className="muted">This shop has no terminal yet.</p>}</div></Dialog>}
      {ask && <OpenRegister shop={ask} onClose={() => setAsk(null)} onOpened={() => { setAsk(null); draw({ visible: false }); setTimeout(() => draw({ visible: true }), 50); }} />}</>);
}
