import fs from 'fs';
import path from 'path';

export type Field = { name: string; id: string; type: number; alias?: string; required?: boolean; unique?: boolean; perm?: string; title?: boolean; tab?: string; options?: Record<string, string>; to?: string; many?: boolean; hint?: string };
/** views: the button shows on a record only when that was opened through one of these views. */
export type Button = { name: string; id: string; click: number; confirm?: boolean; ok?: string; note: string; views?: string[] };
export type Screen = { section: string; name: string; id: string; page: boolean; shown: boolean; newLabel?: string; views: { name: string; id: string; type: number }[]; fields: Field[]; rules: any[]; buttons: Button[] };
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const all = read('screens.json');
export const APP: string = all.app;
export const screens: Screen[] = all.screens.map((s: any) => ({ views: [], fields: [], rules: [], buttons: [], ...s }));
export const roles: { name: string; id: string; sheets: Record<string, any>; pages: string[] }[] = read('roles.json');

/** A screen by its name or id. */
export function screen(key: string): Screen {
  const hit = screens.filter(s => s.id === key || s.name === key);
  const s = hit.find(x => !x.page) || hit[0];
  if (!s) throw new Error(`No screen "${key}" in EMS`);
  return s;
}
/** A field of a screen; "Name#2" is the second one with that name. Visible fields count first. */
export function field(s: Screen, key: string): Field {
  const m = key.match(/^(.*)#(\d+)$/), name = m ? m[1] : key, nth = m ? +m[2] : 1;
  const hits = s.fields.filter(f => f.id === name || f.name === name || f.alias === name).filter((f, _, a) => a.length === 1 || f.type !== 52);
  const order = [...hits.filter(f => f.perm?.[0] !== '0'), ...hits.filter(f => f.perm?.[0] === '0')];
  if (!order[nth - 1]) throw new Error(`"${s.name}" has no field "${key}"`);
  return order[nth - 1];
}
export const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const tidy = (t: unknown) => String(t ?? '').replace(/[\u00a0\ue000-\uf8ff]/g, ' ').replace(/\s+/g, ' ').trim();   // also drops the icon letters of HAP's own font
