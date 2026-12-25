// Line icons on a 24 px grid, drawn for this page, and the two-colour pictures of the launcher.
import React from 'react';

const P = {
  apps: { f: 1, d: 'M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM16 10h4v4h-4zM4 16h4v4H4zM10 16h4v4h-4zM16 16h4v4h-4z' },
  search: { d: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20.5 20.5 16 16' },
  down: { d: 'm6 9 6 6 6-6' }, up: { d: 'm6 15 6-6 6 6' }, left: { d: 'm15 5-7 7 7 7' }, right: { d: 'm9 5 7 7-7 7' },
  caret: { f: 1, d: 'M6 9h12l-6 7z' }, caretRight: { f: 1, d: 'M9 6v12l7-6z' },
  filter: { f: 1, d: 'M3 4h18l-7 8.5V20l-4-2.5v-5z' },
  layers: { d: 'm12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5' },
  star: { d: 'm12 3.3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.2l-5.4 2.9 1.1-6.1L3.2 9.7l6.1-.8z' },
  starOn: { f: 1, d: 'm12 2.6 2.9 6 6.6.9-4.8 4.6 1.2 6.6L12 17.6l-5.9 3.1 1.2-6.6L2.5 9.5l6.6-.9z' },
  gear: { d: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.600 7.600 0 0 0-2.600-1.500L14 2.500h-4l-.4 2.500A7.600 7.600 0 0 0 7 6.500l-2.400-1-2 3.400 2 1.600a7.600 7.600 0 0 0 0 3l-2 1.600 2 3.400 2.400-1a7.600 7.600 0 0 0 2.600 1.500l.4 2.500h4l.4-2.500a7.600 7.600 0 0 0 2.600-1.500l2.400 1 2-3.400z' },
  plus: { d: 'M12 5v14M5 12h14' }, x: { d: 'M6 6l12 12M18 6 6 18' }, check: { d: 'm4.500 12.500 5 5 10-11' }, minus: { d: 'M5 12h14' },
  clock: { d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2' },
  calendar: { d: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
  list: { d: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', w: 2.4 },
  kanban: { f: 1, d: 'M4 4h4.500v16H4zM9.800 4h4.500v10H9.800zM15.600 4H20v13h-4.400z' },
  bar: { f: 1, d: 'M4 13h3.500v7H4zM10.300 8h3.500v12h-3.500zM16.500 4H20v16h-3.500z' },
  line: { d: 'M3 17l5.500-6 4 3.500L21 6' }, pie: { d: 'M12 3v9h9A9 9 0 1 1 12 3zM15.500 3.700a9 9 0 0 1 4.800 4.800h-4.800z' },
  pivot: { d: 'M4 4h16v16H4zM4 9.500h16M9.500 4v16M14.800 9.500V20M9.500 14.800H20' }, cards: { d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  stacked: { f: 1, d: 'M5 5h14v4H5zM5 10h14v4H5zM5 15h14v4H5z' },
  user: { d: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.500 20c.6-3.600 3.700-5.500 7.500-5.500s6.900 1.900 7.500 5.500' },
  users: { d: 'M9 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 19c.5-3.200 3-5 6.500-5s6 1.800 6.500 5M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .7 3.200 2.200 3.500 4.500' },
  phone: { d: 'M5 4h4l1.500 4.500L8 10.500a12 12 0 0 0 5.500 5.500l2-2.500L20 15v4c0 .6-.4 1-1 1A15 15 0 0 1 4 5c0-.6.4-1 1-1z' },
  mail: { d: 'M3.500 6h17v12h-17zM4 6.500l8 6.500 8-6.500' }, edit: { d: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4' },
  download: { d: 'M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4 19.500h16' }, external: { d: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6' },
  sliders: { d: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4' }, clip: { d: 'm19 11-7.500 7.500a4.500 4.500 0 0 1-6.400-6.400L13 4.200a3 3 0 0 1 4.200 4.200L9.500 16.200a1.500 1.500 0 0 1-2.100-2.100L14 7.500' },
  message: { d: 'M4 5h16v11H10l-5 4v-4H4z' }, note: { d: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 9h7M8.500 12.500h4' },
  bell: { d: 'M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4' }, warn: { d: 'M12 4 2.800 20h18.400zM12 10v4.500M12 17.300v.1' }, info: { d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.500M12 7.500v.1' },
  menu: { d: 'M4 6.500h16M4 12h16M4 17.500h16' }, back: { d: 'M20 12H5M11 5.500 4.500 12l6.500 6.500' }, fwd: { d: 'M4 12h15M13 5.500l6.500 6.500-6.500 6.500' },
  swap: { d: 'M4 8h15M15.500 4.500 19 8l-3.500 3.500M20 16H5M8.500 12.500 5 16l3.500 3.500' }, dots: { f: 1, d: 'M12 4a1.800 1.800 0 1 1 0 3.600A1.800 1.800 0 0 1 12 4zM12 10.200a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zM12 16.400a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z' },
  lock: { d: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3' }, truck: { d: 'M3 6h11v10H3zM14 9.500h4l3 3.500v3h-7zM7 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4z' },
  file: { d: 'M6 3h8l4.500 4.500V21H6zM14 3v5h4.500M9 12.500h6M9 16.500h6' }, dollar: { d: 'M12 3v18M16.500 7.500C15.800 6 14.200 5.300 12 5.300c-2.500 0-4.500 1.200-4.500 3.300 0 4.600 9.400 2.200 9.400 6.900 0 2.100-2.100 3.300-4.900 3.300-2.600 0-4.400-.9-5-2.700' },
  tag: { d: 'M4 4h8l8.500 8.500-8 8L4 12zM8 8h.01', w: 2 }, box: { d: 'm12 3 8.500 4.500v9L12 21l-8.500-4.500v-9zM3.500 7.500 12 12l8.500-4.500M12 12v9' },
  cart: { d: 'M3 4h2.500l2.400 11h10L20.500 7H6.200M9 18a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM17 18a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z' },
  wrench: { d: 'M14.500 9.500 5 19M20 6.500l-3 3-2.500-2.500 3-3a5 5 0 0 0-6.300 6.300M20 6.500a5 5 0 0 1-6.300 6.300' }, factory: { d: 'M3 20V10l6 3.500V10l6 3.500V5h5v15zM7 16.500h2M12 16.500h2' },
  car: { d: 'M4 16v-4l2.200-5.500h11.600L20 12v4zM4 12h16M6 16v2.500M18 16v2.500M7.500 14h.01M16.500 14h.01' }, receipt: { d: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6' },
  briefcase: { d: 'M3.500 8h17v11.500h-17zM9 8V5h6v3M3.500 13h17' }, trend: { d: 'M3 17l6-6 4 4 8-9M15.500 6H21v5.500' }, target: { d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM12 11.900v.2', w: 1.900 },
  refresh: { d: 'M20 5v5h-5M4 19v-5h5M19 10a7.500 7.500 0 0 0-13.500-2M5 14a7.500 7.500 0 0 0 13.500 2' }, print: { d: 'M7 8V3.500h10V8M4 8h16v8.500h-3M7 16.500H4M7 13.500h10v7H7z' },
  link: { d: 'M10 14a4 4 0 0 0 5.700 0l3.300-3.300A4 4 0 0 0 13.300 5L12 6.300M14 10a4 4 0 0 0-5.700 0L5 13.300A4 4 0 0 0 10.700 19l1.300-1.300' }, flag: { d: 'M5 21V4h13l-3 4.500 3 4.500H5' }, home: { d: 'M4 11 12 4l8 7v9h-5.500v-5.500h-5V20H4z' },
  book: { d: 'M6 3.500h13v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM4 17.500h15M12 7.500a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM8.800 14.300c.3-1.300 1.500-2 3.200-2s2.900.7 3.200 2' }, grid: { d: 'M4 4h16v16H4zM4 12h16M12 4v16' }, play: { f: 1, d: 'M7 4v16l13-8z' },
  asc: { d: 'M4 7h7M4 12h10M4 17h13M18.500 14V5M15.800 7.500 18.500 4.800l2.700 2.700' }, desc: { d: 'M4 7h13M4 12h10M4 17h7M18.500 10v9M15.800 16.500l2.700 2.700 2.700-2.700' }, fold: { d: 'M5 4v16M19 4v16M8 12h3.500M12.500 12H16M10 9.500 7.500 12l2.500 2.500M14 9.500l2.500 2.500-2.500 2.500' },
};
export default function Icon({ name, size = 16, className = '', title, style }) {
  const p = P[name] || P.info;
  return (
    <svg className={'dk-i ' + className} width={size} height={size} viewBox="0 0 24 24" fill={p.f ? 'currentColor' : 'none'} stroke={p.f ? 'none' : 'currentColor'} strokeWidth={p.w || 2} strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden={!title} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}<path d={p.d} />
    </svg>);
}

// Launcher pictures: flat shapes, main colour (a), its light tone (b), a second colour (c).
const M = {
  crm: ['#1E9E95', '#9C5DB5', [['rect', { x: 9, y: 13, width: 19, height: 19, rx: 4, transform: 'rotate(45 18.500 22.500)' }, 'a'], ['rect', { x: 20, y: 13, width: 19, height: 19, rx: 4, transform: 'rotate(45 29.500 22.500)', opacity: 0.88 }, 'c'], ['path', { d: 'M24 17l5.500 5.500L24 28l-5.500-5.500z' }, 'b']]],
  sales: ['#E46F43', '#8F4B78', [['rect', { x: 8, y: 25, width: 9, height: 15, rx: 2 }, 'b'], ['rect', { x: 19.5, y: 17, width: 9, height: 23, rx: 2 }, 'a'], ['rect', { x: 31, y: 8, width: 9, height: 32, rx: 2 }, 'c']]],
  pos: ['#EE8F3B', '#6C4A7E', [['path', { d: 'M10 22h28v16a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z' }, 'b'], ['path', { d: 'M9 9h30l4 11a5 5 0 0 1-9.500 1.500 5 5 0 0 1-9.500 0 5 5 0 0 1-9.500 0A5 5 0 0 1 5 20z' }, 'a'], ['rect', { x: 26, y: 28, width: 8, height: 12, rx: 1 }, 'c']]],
  purchase: ['#3E8ED0', '#13818C', [['rect', { x: 6, y: 11, width: 36, height: 26, rx: 4 }, 'a'], ['rect', { x: 6, y: 17, width: 36, height: 6, rx: 0 }, 'c'], ['rect', { x: 11, y: 28, width: 12, height: 4, rx: 2 }, 'b']]],
  inventory: ['#D9822B', '#8F3B5C', [['path', { d: 'M7 17h34v20a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z' }, 'a'], ['path', { d: 'M11 8h26l5 9H6z' }, 'c'], ['rect', { x: 18, y: 17, width: 12, height: 9, rx: 1 }, 'b']]],
  manufacturing: ['#2F9E8F', '#C9515E', [['path', { d: 'M7 40V20l11 6v-6l11 6V9h9a2 2 0 0 1 2 2v29z' }, 'a'], ['rect', { x: 29, y: 9, width: 11, height: 17, rx: 1 }, 'c'], ['path', { d: 'M12 31h5v4h-5zM21 31h5v4h-5zM30 31h5v4h-5z' }, 'b']]],
  repairs: ['#8355C4', '#F0A02F', [['path', { d: 'M9 35 26 18l5 5-17 17a3.500 3.500 0 0 1-5-5z' }, 'a'], ['path', { d: 'M40 14a10 10 0 0 1-13 12.500A10 10 0 0 1 35.500 8l-5 5.500 1 4 4 1z' }, 'c']]],
  maintenance: ['#C0507A', '#3C6E91', [['path', { d: 'M21 20l5 5-14.500 15a3.500 3.500 0 0 1-5-5z' }, 'a'], ['path', { d: 'M17 10l8-3 15 14-7 7-4-4-3 1-5-5 1-3z' }, 'c']]],
  fleet: ['#4C82C3', '#E3A83B', [['path', { d: 'M6 25l5-12a4 4 0 0 1 3.700-2.500h18.600A4 4 0 0 1 37 13l5 12v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z' }, 'a'], ['path', { d: 'M13 23l3-7.500h16l3 7.500z' }, 'b'], ['circle', { cx: 13.5, cy: 30, r: 3 }, 'c'], ['circle', { cx: 34.500, cy: 30, r: 3 }, 'c']]],
  invoicing: ['#7A4E9C', '#2A9D8F', [['path', { d: 'M9 6h18l9 9v25a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z' }, 'a'], ['path', { d: 'M27 6l9 9h-7a2 2 0 0 1-2-2z' }, 'b'], ['circle', { cx: 32, cy: 32, r: 9 }, 'c'], ['path', { d: 'M31 27h2v10h-2zM28.500 29.500h7v2h-7zM28.500 33.500h7v2h-7z' }, 'w']]],
  expenses: ['#B9772F', '#5B7DB1', [['path', { d: 'M10 6h22v34l-3.700-2.500L24.600 40 21 37.500 17.400 40l-3.700-2.500L10 40z' }, 'a'], ['path', { d: 'M15 13h12v3H15zM15 20h12v3H15z' }, 'b'], ['circle', { cx: 32, cy: 31, r: 9 }, 'c']]],
  employees: ['#8C4B72', '#E0A03C', [['circle', { cx: 32, cy: 17, r: 6 }, 'c'], ['path', { d: 'M21 38c0-8 4.500-12.500 11-12.500S43 30 43 38z' }, 'c'], ['circle', { cx: 18, cy: 15, r: 7.500 }, 'a'], ['path', { d: 'M5 40c0-9 5-15 13-15s13 6 13 15z' }, 'a']]],
  timeoff: ['#E3A233', '#3A9BB5', [['circle', { cx: 24, cy: 21, r: 12 }, 'a'], ['path', { d: 'M4 30c5-4 9-4 13.300 0s8.700 4 13.400 0 8.300-4 13.300 0v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z' }, 'c']]],
  recruitment: ['#3C8DAD', '#DB6C79', [['circle', { cx: 20, cy: 15, r: 8 }, 'a'], ['path', { d: 'M5 40c0-9 6-14 15-14s15 5 15 14z' }, 'a'], ['circle', { cx: 33, cy: 29, r: 8 }, 'c'], ['circle', { cx: 33, cy: 29, r: 4 }, 'w'], ['path', { d: 'M37.500 36l3-3 5 5-3 3z' }, 'c']]],
  project: ['#5C6BC0', '#43A59B', [['rect', { x: 7, y: 8, width: 15, height: 32, rx: 3 }, 'a'], ['rect', { x: 26, y: 8, width: 15, height: 20, rx: 3 }, 'c'], ['path', { d: 'M11 14h7v3h-7zM11 20h7v3h-7zM30 14h7v3h-7z' }, 'b']]],
  contacts: ['#2C8C99', '#C65D7B', [['rect', { x: 9, y: 6, width: 30, height: 36, rx: 4 }, 'a'], ['circle', { cx: 24, cy: 19, r: 5.500 }, 'w'], ['path', { d: 'M14 33c0-6 4-8.500 10-8.500S34 27 34 33z' }, 'w'], ['path', { d: 'M39 12h3v7h-3zM39 21h3v7h-3zM39 30h3v7h-3z' }, 'c']]],
};
export function ModuleIcon({ name, size = 48, color }) {
  const m = M[name] || M.contacts; const tone = { a: color || m[0], b: `color-mix(in srgb, ${color || m[0]} 38%, #fff)`, c: m[1], w: '#fff' };
  return <svg width={size} height={size} viewBox="2 2 44 44" aria-hidden="true">{m[2].map(([Tag, a, t], i) => <Tag key={i} {...a} fill={tone[t]} />)}</svg>;
}
