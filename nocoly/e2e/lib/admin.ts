import { APIRequestContext, expect } from '@playwright/test';
import { APP, field, screen, Field, tidy } from './data';

const READS = /^(Worksheet\/(GetRowDetail|GetFilterRows|GetRowRelationRows|GetWorksheetOperationLogs)|HomeApp\/GetApp)$/;
export async function api(request: APIRequestContext, what: string, data: object) {
  const r = await request.post(`/wwwapi/${what}`, { data, headers: { 'x-requested-with': 'XMLHttpRequest' } });
  const j = await r.json().catch(() => ({})); return j.data;
}
/** The role that is being debugged now, or '' for full admin. */
export async function activeRole(request: APIRequestContext): Promise<string> {
  const d = await api(request, 'HomeApp/GetApp', { appId: APP, getSection: false });
  if (!d) throw new Error('EMS does not answer: is the browser signed in?');
  return (d.debugRole?.selectedRoles || []).map((r: any) => r.name).join(', ');
}
function nice(f: Field, v: any): string {
  if (v === undefined || v === null || v === '') return '';
  let a: any; try { a = JSON.parse(v); } catch { a = undefined; }
  if (f.options && Array.isArray(a)) return a.map((k: string) => f.options![k] ?? k).join(', ');
  if (Array.isArray(a)) return a.map((x: any) => x?.name ?? x?.fullname ?? x?.departmentName ?? (typeof x === 'object' ? JSON.stringify(x) : x)).join(', ');
  return f.type === 36 ? (v === '1' ? 'on' : 'off') : tidy(v);
}
type Want = string | number | RegExp | ((v: string) => boolean);
/** 31/01/2027 on the screen and 2027-01-31 in the store are the same day. */
const iso = (v: string) => v.replace(/^(\d\d)\/(\d\d)\/(\d{4})/, '$3-$2-$1');
const shown = (v: string) => v.replace(/^(\d{4})-(\d\d)-(\d\d)/, '$3/$2/$1');
export const fits = (got: string, want: Want) => want instanceof RegExp ? want.test(got) || want.test(shown(got)) : typeof want === 'function' ? want(got)
  : typeof want === 'number' ? got !== '' && Math.abs(parseFloat(got.replace(/[^\d.-]/g, '')) - want) < 0.005
  : /^\d{4}-\d\d-\d\d$/.test(want) ? iso(got).slice(0, 10) === want : got === want;

/** Reads what is stored. It never writes. As "admin" it refuses to run while a role is being debugged. */
export class Stored {
  constructor(private request: APIRequestContext, private asAdmin: boolean) {}
  private async call(what: string, data: object) {
    if (!READS.test(what)) throw new Error(`${what} is not a read`);
    if (this.asAdmin) { const r = await activeRole(this.request); if (r) throw new Error(`The saved data has to be checked as full admin, but the role "${r}" is active`); }
    return api(this.request, what, data);
  }
  /** One record, fields by name. null when it is gone or may not be seen. */
  async get(screenName: string, rowId: string, fields: string[]): Promise<Record<string, string> | null> {
    const s = screen(screenName), d = await this.call('Worksheet/GetRowDetail', { worksheetId: s.id, rowId, getType: 1, appId: APP, getTemplate: false });
    if (!d || (d.resultCode && d.resultCode !== 1)) return null;
    const row = JSON.parse(d.rowData || '{}'); return Object.fromEntries(fields.map(n => [n, nice(field(s, n), row[field(s, n).id])]));
  }
  /** Records that carry a word, newest first. Full admin: the whole worksheet, no view filter. A role gets records only through views, so each view is asked. */
  async find(screenName: string, word: string, fields: string[] = []): Promise<(Record<string, string> & { rowId: string })[]> {
    const s = screen(screenName), rows = new Map<string, any>(), from = (viewId: string) => this.call('Worksheet/GetFilterRows', { worksheetId: s.id, viewId, appId: APP, searchType: 1, status: 1, pageSize: 50, pageIndex: 1, keyWords: word, filterControls: [], sortControls: [{ controlId: 'ctime', datatype: 16, isAsc: false }], isGetWorksheet: false });
    for (const d of await Promise.all((this.asAdmin ? [s.id] : s.views.map(v => v.id)).map(from))) for (const x of Array.isArray(d?.data) ? d.data : []) for (const r of x.rows ? x.rows.map((t: any) => typeof t === 'string' ? JSON.parse(t) : t) : [x]) if (r.rowid) rows.set(r.rowid, r);       // a grouped list keeps its records in the groups
    return [...rows.values()].map((r: any) => ({ rowId: r.rowid, ...Object.fromEntries(fields.map(n => [n, nice(field(s, n), r[field(s, n).id])])) }));
  }
  /** The records under a relation or table field. */
  async related(screenName: string, rowId: string, table: string, fields: string[] = []): Promise<(Record<string, string> & { rowId: string })[]> {
    const s = screen(screenName), f = field(s, table), t = screen(f.to!), d = await this.call('Worksheet/GetRowRelationRows', { worksheetId: s.id, rowId, controlId: f.id, pageIndex: 1, pageSize: 100, getWorksheet: false });
    return (d?.data || []).map((r: any) => ({ rowId: r.rowid, ...Object.fromEntries(fields.map(n => [n, nice(field(t, n), r[field(t, n).id])])) }));
  }
  /** Waits until the stored record has these values (automations need some seconds). */
  async until(screenName: string, rowId: string, want: Record<string, Want>, timeout = 60_000) {
    await expect.poll(async () => { const r = await this.get(screenName, rowId, Object.keys(want)); return r ? Object.entries(want).filter(([k, w]) => !fits(r[k], w)).map(([k, w]) => `${k}: is "${r[k]}", should be ${w}`) : ['the record cannot be read']; },
      { message: `${screenName}: stored values`, timeout, intervals: [1000, 2000, 3000] }).toEqual([]);
  }
  /** Waits until so many records stand under a relation, and returns them. */
  async untilRelated(screenName: string, rowId: string, table: string, count: number, fields: string[] = [], timeout = 60_000) {
    await expect.poll(async () => (await this.related(screenName, rowId, table)).length, { message: `${screenName} › ${table}: number of records`, timeout, intervals: [1000, 2000, 3000] }).toBe(count);
    return this.related(screenName, rowId, table, fields);
  }
}
