// Where a tile of the launcher leads. This is the only place that knows it: when the app is split into one app per
// module, give the tile the address of that app's page here and nothing else changes.
//   {module:'crm'}               opens inside this page
//   {view:'Point of Sale'}       another view of the worksheet this page stands on, found by its name
//   {page:[worksheetId, viewId]} a view anywhere; the address needs no app, so it holds after a move
//   {url:'https://…'}            any address
import { config } from '../hap/api.js';

export const TILES = [
  { key: 'crm', name: 'CRM', to: { module: 'crm' } },
  { key: 'sales', name: 'Sales', to: { module: 'sales' } },
  { key: 'pos', name: 'Point of Sale', to: { module: 'pos' } },
  { key: 'purchase', name: 'Purchase', to: { module: 'purchase' } },
  { key: 'inventory', name: 'Inventory', to: { module: 'inventory' } },
  { key: 'manufacturing', name: 'Manufacturing', to: { module: 'manufacturing' } },
  { key: 'repairs', name: 'Repairs', to: { module: 'repairs' } },
  { key: 'maintenance', name: 'Maintenance', to: { module: 'maintenance' } },
  { key: 'fleet', name: 'Fleet', to: { module: 'fleet' } },
  { key: 'invoicing', name: 'Invoicing', to: { module: 'invoicing' } },
  { key: 'expenses', name: 'Expenses', to: { module: 'expenses' } },
  { key: 'employees', name: 'Employees', to: { module: 'employees' } },
  { key: 'timeoff', name: 'Time Off', to: { module: 'timeoff' } },
  { key: 'recruitment', name: 'Recruitment', to: { module: 'recruitment' } },
  { key: 'project', name: 'Project', to: { module: 'project' } },
  { key: 'contacts', name: 'Contacts', to: { module: 'contacts' } },
];
const views = () => ((config.worksheetInfo || {}).views || []);
const goTo = (path) => window.open(new URL(path, window.location.origin).href, '_top');
// Opens the tile; false when it leads nowhere yet.
export function openTile(tile, openModule, modules) {
  const { module, view, page, url } = tile.to;
  if (module) { if (!modules[module]) return false; openModule(module); return true; }
  const v = view && views().find((x) => (x.name || '').trim().toLowerCase() === view.toLowerCase());
  if (v) { goTo(`/worksheet/${config.worksheetId}/view/${v.viewId}`); return true; }
  if (page) { goTo(`/worksheet/${page[0]}/view/${page[1]}`); return true; }
  if (url) { window.open(url, '_top'); return true; }
  return false;
}
export const ready = (tile, modules) => !tile.to.module || !!modules[tile.to.module];
// The start page offers the pages the user's role may open: HAP names only those views of this worksheet. Views named otherwise: all tiles.
export function allowed(tiles) {
  const names = new Set(views().map((v) => (v.name || '').trim().toLowerCase())); const mine = tiles.filter((t) => names.has(t.name.toLowerCase()));
  return mine.length ? mine : tiles;
}
