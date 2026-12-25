// Small parts used everywhere: drop-down, dialog, notifications, avatar, badge, tags, stars, empty and loading states.
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.js';
import { date, datetime, readDate } from '../hap/format.js';

export const Deck = createContext(null);
export const useDeck = () => useContext(Deck);
export const cx = (...a) => a.filter(Boolean).join(' ');
export const isPhone = () => window.innerWidth < 768;
export function useWidth() {
  const [w, set] = useState(window.innerWidth);
  useEffect(() => { const f = () => set(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return w;
}

// ---------- drop-down ----------
let openMenuBar = null; // only one menu of the top bar is open: the mouse walks from one to the next
export function Drop({ children, button, className, align = 'start', width, onOpen, menuClass, title, disabled, hover }) {
  const [open, set] = useState(false); const [pos, setPos] = useState(null); const ref = useRef(null); const menu = useRef(null);
  const close = useCallback(() => set(false), []);
  useEffect(() => { if (!open || !hover) return undefined; if (openMenuBar && openMenuBar !== close) openMenuBar(); openMenuBar = close; return () => { if (openMenuBar === close) openMenuBar = null; }; }, [open, hover, close]);
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = () => {
      const b = ref.current.getBoundingClientRect(); const m = menu.current; if (!m) return;
      const w = Math.min(m.offsetWidth, window.innerWidth - 8); const h = m.offsetHeight; const under = window.innerHeight - b.bottom - 6;
      const left = Math.max(4, Math.min(align === 'end' ? b.right - w : b.left, window.innerWidth - w - 4));
      const top = h > under && b.top > under ? Math.max(4, b.top - Math.min(h, b.top - 8) - 2) : b.bottom + 1;
      setPos({ left, top, maxHeight: h > under && b.top > under ? b.top - 8 : under });
    };
    place(); const out = (e) => { if (!menu.current || (!menu.current.contains(e.target) && !ref.current.contains(e.target))) close(); };
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (!['ArrowDown', 'ArrowUp'].includes(e.key) || !menu.current || /INPUT|SELECT/.test(e.target.tagName)) return;
      const items = [...menu.current.querySelectorAll('button:not(:disabled),a')]; if (!items.length) return;
      e.preventDefault(); const i = items.indexOf(document.activeElement); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
    };
    document.addEventListener('mousedown', out, true); document.addEventListener('keydown', key, true); window.addEventListener('resize', place);
    const watch = new ResizeObserver(place); watch.observe(menu.current);
    return () => { document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', place); watch.disconnect(); };
  }, [open, align, close]);
  const toggle = (e) => { if (e) e.stopPropagation(); if (disabled) return; if (!open && onOpen) onOpen(); set(!open); };
  return (
    <>
      <button type="button" ref={ref} title={title} disabled={disabled} className={cx(className, open && 'show')} onClick={toggle} aria-expanded={open} onMouseEnter={hover ? () => { if (document.querySelector('.dk-nav .show')) set(true); } : undefined}>{typeof button === 'function' ? button(open) : button}</button>
      {open && createPortal(
        <div ref={menu} className={cx('dk-menu', menuClass)} style={{ ...(pos || { left: -9999, top: 0 }), width }} onClick={(e) => { e.stopPropagation(); if (e.target.closest('[data-close]')) close(); }}>
          {typeof children === 'function' ? children(close) : children}
        </div>, document.body)}
    </>);
}
export const Item = ({ children, onClick, on, icon, className, disabled, title, keep }) => (
  <button type="button" className={cx('dk-item', on && 'on', className)} onClick={onClick} disabled={disabled} title={title} data-close={keep ? undefined : ''} role="menuitem">
    {on !== undefined && <span className="dk-tick">{on ? <Icon name="check" size={13} /> : null}</span>}{icon && <Icon name={icon} size={14} className="dk-item-i" />}<span className="dk-item-t">{children}</span>
  </button>);
export const Divider = () => <div className="dk-hr" />;

// ---------- a date ----------
// Written and typed as DD/MM/YYYY hh:mm:ss AM/PM in every browser, whatever its language; the button opens the browser's own calendar.
// value and onChange as for <input type="date">: 2026-12-25, or with a time 2026-12-25T18:30:15
export function DateIn({ value, onChange, withTime, disabled, label, onEnter }) {
  const say = (v) => (v ? (withTime ? datetime(String(v).replace('T', ' ')) : date(v)) : ''); const [t, setT] = useState(say(value)); const pick = useRef(null);
  useEffect(() => { setT(say(value)); }, [value, withTime]); // eslint-disable-line
  const take = (s) => { const v = s.trim() ? readDate(s, withTime) : ''; if (s.trim() && !v) { setT(say(value)); return; } if (v !== String(value || '')) onChange(v); setT(say(v)); };
  const open = () => { const i = pick.current; try { i.showPicker(); } catch (e) { i.focus(); i.click(); } };
  return (
    <span className={cx('dk-datein', withTime && 'time')}>
      <input className="dk-in" type="text" inputMode="numeric" autoComplete="off" aria-label={label} disabled={disabled} placeholder={withTime ? 'DD/MM/YYYY hh:mm:ss AM' : 'DD/MM/YYYY'} value={t} onChange={(e) => setT(e.target.value)} onBlur={(e) => take(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { take(e.target.value); if (onEnter) onEnter(); } }} />
      <button type="button" className="dk-btn ghost icon" title="Choose a date" disabled={disabled} onClick={open}><Icon name="calendar" size={15} /></button>
      <input ref={pick} className="native" type={withTime ? 'datetime-local' : 'date'} step={withTime ? 1 : undefined} tabIndex={-1} aria-hidden="true" disabled={disabled} value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </span>);
}

// ---------- dialog ----------
export function Dialog({ title, children, footer, onClose, size = 'md' }) {
  const box = useRef(null);
  useEffect(() => {
    const key = (e) => { const all = document.querySelectorAll('.dk-dialog'); if (e.key === 'Escape' && onClose && all[all.length - 1] === box.current) { e.stopImmediatePropagation(); onClose(); } }; // the window in front only
    document.addEventListener('keydown', key); const f = box.current && box.current.querySelector('input,select,textarea,.dk-foot .primary'); if (f) f.focus();
    return () => document.removeEventListener('keydown', key);
  }, []); // eslint-disable-line
  return createPortal(
    <div className="dk-shade" onMouseDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className={'dk-dialog ' + size} ref={box} role="dialog" aria-label={title}>
        <header><h4>{title}</h4>{onClose && <button type="button" className="dk-btn ghost icon" onClick={onClose} title="Close"><Icon name="x" /></button>}</header>
        <div className="dk-dialog-body">{children}</div>
        {footer && <footer className="dk-foot">{footer}</footer>}
      </div>
    </div>, document.body);
}

// ---------- notifications and questions ----------
export function useMessages() {
  const [list, set] = useState([]); const [ask, setAsk] = useState(null); const n = useRef(0);
  const drop = useCallback((id) => set((l) => l.filter((x) => x.id !== id)), []);
  const notify = useCallback((text, type = 'info', title = '', act = null) => {
    const id = ++n.current; set((l) => l.filter((x) => x.text !== text).concat({ id, text, type, title, act }).slice(-4));
    if (type !== 'danger') setTimeout(() => drop(id), type === 'warning' || act ? 9000 : 4500); else setTimeout(() => drop(id), 15000);
  }, [drop]);
  const confirm = useCallback((o) => new Promise((done) => setAsk({ ...o, done: (v) => { setAsk(null); done(v); } })), []);
  const view = (
    <>
      {createPortal(<div className="dk-toasts" aria-live="polite">{list.map((t) => (
        <div key={t.id} className={'dk-toast ' + t.type}><div className="dk-toast-t">{t.title && <b>{t.title}</b>}<span>{t.text}</span>{t.act && <button type="button" className="dk-link" onClick={() => { drop(t.id); t.act.run(); }}>{t.act.label}</button>}</div><button type="button" onClick={() => drop(t.id)} title="Close"><Icon name="x" size={14} /></button></div>))}</div>, document.body)}
      {ask && <Dialog title={ask.title || 'Confirmation'} size="sm" onClose={() => ask.done(false)} footer={<><button type="button" className="dk-btn primary" onClick={() => ask.done(true)}>{ask.ok || 'Ok'}</button><button type="button" className="dk-btn" onClick={() => ask.done(false)}>{ask.no || 'Cancel'}</button></>}><p className="dk-ask">{ask.text}</p>{ask.more && <p className="muted">{ask.more}</p>}</Dialog>}
    </>);
  return useMemo(() => ({ notify, confirm, view }), [notify, confirm, list, ask]); // eslint-disable-line
}

// ---------- people, badges, tags, stars ----------
const TONES = ['#8f3b76', '#1b7f8c', '#b0662a', '#3f6fb5', '#5d8a3a', '#a34a4a', '#6a55a8', '#2f8f6f', '#a8782a', '#4b5f8c'];
const hash = (s) => [...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export function Avatar({ person, size = 24, title }) {
  const [bad, set] = useState(false); if (!person) return null;
  const src = person.avatar && !bad ? String(person.avatar).replace(/\/w\/\d+\/h\/\d+/, size <= 24 ? '/w/48/h/48' : '/w/100/h/100') : '';
  const name = title || person.name;
  return src ? <img className="dk-av" src={src} width={size} height={size} alt="" title={name} onError={() => set(true)} /> : <span className="dk-av" title={name} style={{ width: size, height: size, fontSize: size * 0.46, background: TONES[hash(person.name) % TONES.length] }}>{(person.name || '?').trim().charAt(0).toUpperCase()}</span>;
}
// Odoo's soft tag colours
const SOFT = ['#e9ecef', '#ff9c9c', '#f7c698', '#fde388', '#bbd7f8', '#d9a8cc', '#f8d6c8', '#89e1db', '#97a6f9', '#ff9ecc', '#b7edbe', '#e6dbfc'];
export const softColor = (name) => SOFT[1 + (hash(name) % (SOFT.length - 1))];
export const Tag = ({ children, color }) => <span className="dk-tag" style={{ background: color || softColor(children) }}>{children}</span>;
export const TONE = { info: 1, success: 1, warning: 1, danger: 1, muted: 1, primary: 1 };
// The app's own colour of an option, made soft.
export function Badge({ children, tone, color }) {
  const title = typeof children === 'string' ? children : undefined; // a long one is cut in a narrow column
  if (tone) return <span className={'dk-badge ' + tone} title={title}>{children}</span>;
  if (color && /^#/.test(color)) return <span className="dk-badge own" title={title} style={{ '--c': color.slice(0, 7) }}>{children}</span>;
  return <span className="dk-badge muted" title={title}>{children}</span>;
}
export function Stars({ value, max = 3, onChange, size = 15 }) {
  const [hov, set] = useState(0); const n = hov || Math.round(Number(value) || 0);
  return (
    <span className={cx('dk-stars', onChange && 'live')} onMouseLeave={() => set(0)}>
      {Array.from({ length: max }, (_, i) => (
        <button type="button" key={i} disabled={!onChange} className={i < n ? 'on' : ''} title={onChange ? `Priority ${i + 1}` : undefined} onMouseEnter={onChange ? () => set(i + 1) : undefined}
          onClick={onChange ? (e) => { e.stopPropagation(); onChange(i + 1 === Math.round(Number(value) || 0) ? 0 : i + 1); } : undefined}><Icon name={i < n ? 'starOn' : 'star'} size={size} /></button>))}
    </span>);
}

// ---------- states ----------
export const Spin = ({ size = 18 }) => <span className="dk-spin" style={{ width: size, height: size }} />;
export const Bone = ({ w = '100%', h = 12, style }) => <span className="dk-bone" style={{ width: w, height: h, ...style }} />;
export function Empty({ title, help, action }) {
  return <div className="dk-empty"><div className="dk-face" aria-hidden="true"><i /><i /><b /></div><h3>{title}</h3>{help && <p>{help}</p>}{action}</div>;
}
export function Problem({ error, onRetry }) {
  const no = error && error.code === 7;
  return <div className="dk-empty"><Icon name={no ? 'lock' : 'warn'} size={44} className="muted" /><h3>{no ? 'Access denied' : 'Something went wrong'}</h3><p>{(error && error.message) || String(error)}</p>{onRetry && !no && <button type="button" className="dk-btn primary" onClick={onRetry}>Try again</button>}</div>;
}
export class Boundary extends React.Component {
  constructor(p) { super(p); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { (window.__deckErrors = window.__deckErrors || []).push(String(error && error.stack || error).slice(0, 600)); }
  componentDidUpdate(prev) { if (prev.id !== this.props.id && this.state.error) this.setState({ error: null }); }
  render() { return this.state.error ? <Problem error={this.state.error} onRetry={() => this.setState({ error: null })} /> : this.props.children; }
}
